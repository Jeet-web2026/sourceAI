import {
  BadGatewayException,
  BadRequestException,
  HttpException,
  Injectable,
  Logger,
  NotImplementedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
// eslint-disable-next-line @typescript-eslint/no-require-imports
import Razorpay = require('razorpay');
import { validatePaymentVerification } from 'razorpay/dist/utils/razorpay-utils';
import { DataSource, In } from 'typeorm';
import { Plans } from '../../plans/model/plan.entity';
import {
  TransactionStatus,
  TransactionType,
  UserPaymentTransaction,
} from '../../user/model/user-payment-transaction.entity';
import {
  SubscriptionStatus,
  UserSubscription,
} from '../../user/model/user-subscription.entity';
import {
  CheckoutResult,
  PaymentGateway,
  PaymentProvider,
} from './payment-gateway.interface';
import { VerifyPaymentDto } from '../dtos/verify-payment.dto';
import { PaymentStatusEvent } from '../../../common/events/payment-status.event';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { runInBackground } from '../../../common/utils/run-in-background';

@Injectable()
export class RazorpayGateway implements PaymentGateway {
  private client?: Razorpay;
  private readonly logger = new Logger(RazorpayGateway.name);

  constructor(
    private readonly config: ConfigService,
    private readonly dataSource: DataSource,
    private readonly eventService: EventEmitter2,
  ) { }

  private get razorpay() {
    return (this.client ??= new Razorpay({
      key_id: this.config.getOrThrow<string>('RAZORPAY_KEY_ID'),
      key_secret: this.config.getOrThrow<string>('RAZORPAY_KEY_SECRET'),
    }));
  }

  async createCheckout(
    userId: string,
    planCode: string,
  ): Promise<CheckoutResult> {
    const plan = await this.dataSource
      .getRepository(Plans)
      .findOneBy({ code: planCode, isActive: true });
    if (!plan?.planPrice) {
      throw new BadRequestException('This plan is not available for purchase');
    }

    try {
      const orderRequest = {
        amount: plan.planPrice,
        currency: plan.currency,
        checkout_config_id: this.config.getOrThrow<string>(
          'RAZORPAY_CONFIGARATION_ID',
        ),
        notes: { userId, planCode },
      };
      const order = await this.razorpay.orders.create(orderRequest);

      await this.dataSource.getRepository(UserPaymentTransaction).save({
        userId,
        planId: plan.id,
        type: TransactionType.SUBSCRIPTION,
        status: TransactionStatus.PENDING,
        description: `${plan.planName} plan`,
        amount: plan.planPrice,
        currency: plan.currency,
        provider: PaymentProvider.RAZORPAY,
        providerPaymentId: order.id,
      });

      return {
        provider: PaymentProvider.RAZORPAY,
        orderId: order.id,
        amount: plan.planPrice,
        currency: plan.currency,
        keyId: this.config.getOrThrow<string>('RAZORPAY_KEY_ID'),
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.logger.error(
        `Checkout failed for plan ${planCode}`,
        error instanceof Error ? error.stack : JSON.stringify(error),
      );
      throw new BadGatewayException('Could not start checkout');
    }
  }

  async verifyPayment(userId: string, dto: VerifyPaymentDto) {
    const isValid = validatePaymentVerification(
      { order_id: dto.razorpay_order_id, payment_id: dto.razorpay_payment_id },
      dto.razorpay_signature,
      this.config.getOrThrow<string>('RAZORPAY_KEY_SECRET'),
    );
    if (!isValid) throw new BadRequestException('Payment verification failed');

    const paid = await this.dataSource.transaction(async (manager) => {
      const where = {
        userId,
        provider: PaymentProvider.RAZORPAY,
        providerPaymentId: dto.razorpay_order_id,
      };

      const { affected } = await manager.update(
        UserPaymentTransaction,
        {
          ...where,
          status: In([
            TransactionStatus.PENDING,
            TransactionStatus.FAILED,
            TransactionStatus.CANCELLED,
          ]),
        },
        { status: TransactionStatus.PAID },
      );
      if (!affected) return null;

      const payment = await manager.findOneByOrFail(UserPaymentTransaction, where);
      const plan = await manager.findOneByOrFail(Plans, { id: payment.planId! });

      const periodEnd = new Date();
      periodEnd.setDate(periodEnd.getDate() + (plan.validityDays ?? 30));

      await manager.upsert(
        UserSubscription,
        {
          userId,
          planId: plan.id,
          status: SubscriptionStatus.ACTIVE,
          provider: PaymentProvider.RAZORPAY,
          currentPeriodEnd: periodEnd,
          cancelAtPeriodEnd: true,
        },
        ['userId'],
      );

      await manager.increment(UserSubscription, { userId }, 'monthlyCredits', plan.credits);

      return { transactionId: payment.id, periodEnd };
    });

    if (paid) {
      this.sendPaymentEmail(
        paid.transactionId,
        TransactionStatus.PAID,
        dto.razorpay_payment_id,
        paid.periodEnd,
      );
    }

    return { status: 'ok' };
  }

  cancelSubscription(): Promise<void> {
    return Promise.reject(new NotImplementedException());
  }

  handleWebhook(): Promise<void> {
    return Promise.reject(new NotImplementedException());
  }

  sendPaymentEmail(
    transactionId: string,
    status: TransactionStatus,
    paymentId?: string,
    periodEnd?: Date,
    reason?: string,
  ) {
    runInBackground(
      this.eventService.emitAsync(
        PaymentStatusEvent.NAME,
        new PaymentStatusEvent(transactionId, status, paymentId, periodEnd, reason),
      ),
      'payment email',
    );
  }
}

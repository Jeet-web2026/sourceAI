import {
  BadGatewayException,
  BadRequestException,
  HttpException,
  Injectable,
  Logger,
  NotImplementedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from '@nestjs/event-emitter';
import Stripe from 'stripe';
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
import { PaymentStatusEvent } from '../../../common/events/payment-status.event';
import { runInBackground } from '../../../common/utils/run-in-background';

@Injectable()
export class StripeGateway implements PaymentGateway {
  private client?: InstanceType<typeof Stripe>;
  private readonly logger = new Logger(StripeGateway.name);

  constructor(
    private readonly config: ConfigService,
    private readonly dataSource: DataSource,
    private readonly eventService: EventEmitter2,
  ) { }

  private get stripe() {
    return (this.client ??= new Stripe(
      this.config.getOrThrow<string>('STRIPE_SECRET_KEY'),
    ));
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

    const returnUrl = `${this.config.getOrThrow<string>('FRONTEND_URI')}/dashboard/subscription`;

    try {
      const session = await this.stripe.checkout.sessions.create({
        mode: 'payment',
        client_reference_id: userId,
        metadata: { userId, planCode },
        billing_address_collection: 'required', // needed for Indian exports
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: plan.currency.toLowerCase(),
              unit_amount: plan.planPrice,
              product_data: { name: `${plan.planName} plan` },
            },
          },
        ],
        success_url: `${returnUrl}?payment=success`,
        cancel_url: `${returnUrl}?payment=cancelled`,
      });

      if (!session.url) throw new Error('Stripe returned no checkout URL');

      await this.dataSource.getRepository(UserPaymentTransaction).save({
        userId,
        planId: plan.id,
        type: TransactionType.SUBSCRIPTION,
        status: TransactionStatus.PENDING,
        description: `${plan.planName} plan`,
        amount: plan.planPrice,
        currency: plan.currency,
        provider: PaymentProvider.STRIPE,
        providerPaymentId: session.id,
      });

      return { provider: PaymentProvider.STRIPE, url: session.url };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.logger.error(
        `Checkout failed for plan ${planCode}`,
        error instanceof Error ? error.stack : JSON.stringify(error),
      );
      throw new BadGatewayException('Could not start checkout');
    }
  }

  async handleWebhook(rawBody: Buffer, signature: string): Promise<void> {
    const secret = this.config.getOrThrow<string>('STRIPE_WEBHOOK_SECRET');

    let event: ReturnType<
      InstanceType<typeof Stripe>['webhooks']['constructEvent']
    >;
    try {
      event = this.stripe.webhooks.constructEvent(rawBody, signature, secret);
    } catch {
      throw new BadRequestException('Invalid webhook signature');
    }

    switch (event.type) {
      case 'checkout.session.completed':
      case 'checkout.session.async_payment_succeeded': {
        const session = event.data.object;
        if (session.payment_status !== 'paid') break;

        const intent = session.payment_intent;
        await this.markPaid(
          session.id,
          typeof intent === 'string' ? intent : intent?.id,
        );
        break;
      }

      case 'checkout.session.async_payment_failed':
        await this.markFailed(event.data.object.id, 'Your payment was declined');
        break;

      case 'checkout.session.expired': // abandoned checkout, no email
        await this.markFailed(event.data.object.id);
        break;

      case 'charge.refunded': {
        const { refunded, payment_intent } = event.data.object;
        if (!refunded || !payment_intent) break; // ignore partial refunds

        const intentId =
          typeof payment_intent === 'string' ? payment_intent : payment_intent.id;
        const { data } = await this.stripe.checkout.sessions.list({
          payment_intent: intentId,
          limit: 1,
        });
        if (data[0]) await this.markRefunded(data[0].id, intentId);
        break;
      }
    }
  }

  cancelSubscription(): Promise<void> {
    return Promise.reject(new NotImplementedException());
  }

  private async markPaid(sessionId: string, paymentId?: string) {
    const paid = await this.dataSource.transaction(async (manager) => {
      const where = {
        provider: PaymentProvider.STRIPE,
        providerPaymentId: sessionId,
      };

      // only one request can win this update, so credits are added once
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
      const { userId } = payment;

      const periodEnd = new Date();
      periodEnd.setDate(periodEnd.getDate() + (plan.validityDays ?? 30));

      await manager.upsert(
        UserSubscription,
        {
          userId,
          planId: plan.id,
          status: SubscriptionStatus.ACTIVE,
          provider: PaymentProvider.STRIPE,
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
        paymentId,
        paid.periodEnd,
      );
    }
  }

  private async markFailed(sessionId: string, reason?: string) {
    const id = await this.changeStatus(
      sessionId,
      TransactionStatus.PENDING,
      TransactionStatus.FAILED,
    );

    if (id && reason) {
      this.sendPaymentEmail(id, TransactionStatus.FAILED, undefined, undefined, reason);
    }
  }

  private async markRefunded(sessionId: string, paymentId: string) {
    const id = await this.changeStatus(
      sessionId,
      TransactionStatus.PAID,
      TransactionStatus.REFUNDED,
    );

    if (id) this.sendPaymentEmail(id, TransactionStatus.REFUNDED, paymentId);
  }

  private async changeStatus(
    sessionId: string,
    from: TransactionStatus,
    to: TransactionStatus,
  ) {
    const repo = this.dataSource.getRepository(UserPaymentTransaction);
    const txn = await repo.findOneBy({
      provider: PaymentProvider.STRIPE,
      providerPaymentId: sessionId,
    });
    if (!txn) return null;

    const { affected } = await repo.update(
      { id: txn.id, status: from },
      { status: to },
    );
    return affected ? txn.id : null;
  }

  private sendPaymentEmail(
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
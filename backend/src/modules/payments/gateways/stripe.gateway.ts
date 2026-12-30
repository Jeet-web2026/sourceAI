import {
  BadGatewayException,
  BadRequestException,
  Injectable,
  Logger,
  NotImplementedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { DataSource } from 'typeorm';
import { Plans } from '../../plans/model/plan.entity';
import {
  TransactionStatus,
  TransactionType,
  UserPaymentTransaction,
} from '../../user/model/user-payment-transaction.entity';
import {
  CheckoutResult,
  PaymentGateway,
  PaymentProvider,
} from './payment-gateway.interface';
import { activatePlan } from '../helper/activate-plan';

@Injectable()
export class StripeGateway implements PaymentGateway {
  private client?: InstanceType<typeof Stripe>;
  private readonly logger = new Logger(StripeGateway.name);

  constructor(
    private readonly config: ConfigService,
    private readonly dataSource: DataSource,
  ) {}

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
              unit_amount: plan.planPrice, // already in the smallest unit
              product_data: { name: `${plan.planName} plan` },
            },
          },
        ],
        success_url: `${returnUrl}?payment=success`,
        cancel_url: `${returnUrl}?payment=cancelled`,
      });

      console.log(session);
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

    if (
      event.type !== 'checkout.session.completed' &&
      event.type !== 'checkout.session.async_payment_succeeded'
    ) {
      return;
    }

    const session = event.data.object;
    if (session.payment_status !== 'paid') return;

    await activatePlan(this.dataSource, {
      provider: PaymentProvider.STRIPE,
      providerPaymentId: session.id,
    });
  }

  cancelSubscription(): Promise<void> {
    return Promise.reject(new NotImplementedException());
  }
}

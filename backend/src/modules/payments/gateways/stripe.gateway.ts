import { Injectable, NotImplementedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { CheckoutResult, PaymentGateway } from './payment-gateway.interface';

@Injectable()
export class StripeGateway implements PaymentGateway {
  private client?: InstanceType<typeof Stripe>;

  constructor(private readonly config: ConfigService) {}

  private get stripe() {
    return (this.client ??= new Stripe(
      this.config.getOrThrow<string>('STRIPE_SECRET_KEY'),
    ));
  }

  createCheckout(): Promise<CheckoutResult> {
    return Promise.reject(new NotImplementedException());
  }

  cancelSubscription(): Promise<void> {
    return Promise.reject(new NotImplementedException());
  }

  handleWebhook(): Promise<void> {
    return Promise.reject(new NotImplementedException());
  }
}

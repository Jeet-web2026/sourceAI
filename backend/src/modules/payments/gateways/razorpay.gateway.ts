import { Injectable, NotImplementedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
// eslint-disable-next-line @typescript-eslint/no-require-imports
import Razorpay = require('razorpay');
import { CheckoutResult, PaymentGateway } from './payment-gateway.interface';

@Injectable()
export class RazorpayGateway implements PaymentGateway {
  private client?: Razorpay;

  constructor(private readonly config: ConfigService) {}

  private get razorpay() {
    return (this.client ??= new Razorpay({
      key_id: this.config.getOrThrow<string>('RAZORPAY_KEY_ID'),
      key_secret: this.config.getOrThrow<string>('RAZORPAY_KEY_SECRET'),
    }));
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

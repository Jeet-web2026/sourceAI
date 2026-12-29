import { Injectable, NotImplementedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Razorpay = require('razorpay');
import { CheckoutResult, PaymentGateway } from './payment-gateway.interface';

@Injectable()
export class RazorpayGateway implements PaymentGateway {
    private client?: Razorpay;

    constructor(private readonly config: ConfigService) { }

    private get razorpay() {
        return (this.client ??= new Razorpay({
            key_id: this.config.getOrThrow<string>('RAZORPAY_KEY_ID'),
            key_secret: this.config.getOrThrow<string>('RAZORPAY_KEY_SECRET'),
        }));
    }

    async createCheckout(userId: string, planCode: string): Promise<CheckoutResult> {
        throw new NotImplementedException();
    }

    async cancelSubscription(providerSubscriptionId: string): Promise<void> {
        throw new NotImplementedException();
    }

    async handleWebhook(rawBody: Buffer, signature: string): Promise<void> {
        throw new NotImplementedException();
    }
}
import { Injectable } from '@nestjs/common';
import {
  PaymentGateway,
  PaymentProvider,
} from '../gateways/payment-gateway.interface';
import { RazorpayGateway } from '../gateways/razorpay.gateway';
import { StripeGateway } from '../gateways/stripe.gateway';
import { VerifyPaymentDto } from '../dtos/verify-payment.dto';

@Injectable()
export class PaymentsService {
  constructor(
    private readonly stripe: StripeGateway,
    private readonly razorpay: RazorpayGateway,
  ) { }

  private gateway(provider: PaymentProvider): PaymentGateway {
    return provider === PaymentProvider.STRIPE ? this.stripe : this.razorpay;
  }

  verifyRazorpayPayment(userId: string, dto: VerifyPaymentDto) {
    return this.razorpay.verifyPayment(userId, dto);
  }

  createCheckout(userId: string, provider: PaymentProvider, planCode: string) {
    return this.gateway(provider).createCheckout(userId, planCode);
  }

  handleWebhook(provider: PaymentProvider, rawBody: Buffer, signature: string) {
    return this.gateway(provider).handleWebhook(rawBody, signature);
  }
}

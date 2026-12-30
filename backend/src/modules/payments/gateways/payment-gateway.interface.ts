export enum PaymentProvider {
  STRIPE = 'stripe',
  RAZORPAY = 'razorpay',
}

export type CheckoutResult =
  | { provider: PaymentProvider.STRIPE; url: string }
  | {
      provider: PaymentProvider.RAZORPAY;
      orderId: string;
      amount: number;
      currency: string;
      keyId: string;
    };

export interface PaymentGateway {
  createCheckout(userId: string, planCode: string): Promise<CheckoutResult>;
  cancelSubscription(providerSubscriptionId: string): Promise<void>;
  handleWebhook(rawBody: Buffer, signature: string): Promise<void>;
}

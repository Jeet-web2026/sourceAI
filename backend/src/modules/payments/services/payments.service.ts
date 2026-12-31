import { Injectable } from '@nestjs/common';
import {
  PaymentGateway,
  PaymentProvider,
} from '../gateways/payment-gateway.interface';
import { RazorpayGateway } from '../gateways/razorpay.gateway';
import { StripeGateway } from '../gateways/stripe.gateway';
import { VerifyPaymentDto } from '../dtos/verify-payment.dto';
import { UpdatePaymentStatusDto } from '../dtos/update-payment-status.dto';
import { TransactionStatus, UserPaymentTransaction } from '../../user/model/user-payment-transaction.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { UserSubscription } from '../../user/model/user-subscription.entity';

@Injectable()
export class PaymentsService {
  constructor(
    private readonly stripe: StripeGateway,
    private readonly razorpay: RazorpayGateway,
    @InjectRepository(UserPaymentTransaction)
    private readonly paymenttransactionRepository: Repository<UserPaymentTransaction>,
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

  async updateStatus(userId: string, dto: UpdatePaymentStatusDto) {
    const allowedFrom =
      dto.status === TransactionStatus.CANCELLED
        ? [TransactionStatus.PENDING]
        : [TransactionStatus.PENDING, TransactionStatus.CANCELLED, TransactionStatus.FAILED];

    const result = await this.paymenttransactionRepository.update(
      {
        userId,
        provider: PaymentProvider.RAZORPAY,
        providerPaymentId: dto.orderId,
        status: In(allowedFrom),
      },
      {
        status: dto.status,
        ...(dto.paymentId && { razorpayPaymentId: dto.paymentId }),
        ...(dto.reason && { failureReason: dto.reason }),
      },
    );

    return { updated: (result.affected ?? 0) > 0 };
  }
}

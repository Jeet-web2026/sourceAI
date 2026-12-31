import { Module } from '@nestjs/common';
import { PaymentsController } from './controller/payments.controller';
import { PaymentsService } from './services/payments.service';
import { StripeGateway } from './gateways/stripe.gateway';
import { RazorpayGateway } from './gateways/razorpay.gateway';
import { UserModule } from '../user/user.module';
import { PaymentStatusListener } from '../../common/listner/payment-status.listener';

@Module({
  controllers: [PaymentsController],
  providers: [PaymentsService, StripeGateway, RazorpayGateway, PaymentStatusListener],
  exports: [PaymentsService],
  imports: [UserModule]
})
export class PaymentsModule {}

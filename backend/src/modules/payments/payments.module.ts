import { Module } from '@nestjs/common';
import { PaymentsController } from './controller/payments.controller';
import { PaymentsService } from './services/payments.service';
import { StripeGateway } from './gateways/stripe.gateway';
import { RazorpayGateway } from './gateways/razorpay.gateway';
import { UserModule } from '../user/user.module';

@Module({
  controllers: [PaymentsController],
  providers: [PaymentsService, StripeGateway, RazorpayGateway],
  exports: [PaymentsService],
  imports: [UserModule]
})
export class PaymentsModule {}

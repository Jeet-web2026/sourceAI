import { Module } from "@nestjs/common";
import { PaymentsController } from "./controller/payments.controller";
import { PaymentsService } from "./services/payments.service";
import { StripeGateway } from "./gateways/stripe.gateway";
import { RazorpayGateway } from "./gateways/razorpay.gateway";

@Module({
    controllers: [PaymentsController],
    providers: [PaymentsService, StripeGateway, RazorpayGateway],
    exports: [PaymentsService],
})
export class PaymentsModule { }
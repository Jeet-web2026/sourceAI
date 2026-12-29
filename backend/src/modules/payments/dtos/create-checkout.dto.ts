import { IsEnum, IsString } from 'class-validator';
import { PaymentProvider } from '../gateways/payment-gateway.interface';

export class CreateCheckoutDto {
    @IsEnum(PaymentProvider)
    provider!: PaymentProvider;

    @IsString()
    planCode!: string;
}
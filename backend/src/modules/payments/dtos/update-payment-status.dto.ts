import { IsIn, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { TransactionStatus } from '../../user/model/user-payment-transaction.entity';

export class UpdatePaymentStatusDto {
    @IsString()
    @IsNotEmpty()
    orderId!: string;

    @IsIn([TransactionStatus.FAILED, TransactionStatus.CANCELLED])
    status!: TransactionStatus.FAILED | TransactionStatus.CANCELLED;

    @IsOptional()
    @IsString()
    paymentId?: string;

    @IsOptional()
    @IsString()
    @MaxLength(500)
    reason?: string;
}
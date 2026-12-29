import { ApiProperty } from "@nestjs/swagger";
import { TransactionStatus, TransactionType } from "../../user/model/user-payment-transaction.entity";

export class TransactionResponseDto {
    @ApiProperty() id!: string;
    @ApiProperty({ enum: TransactionType }) type!: TransactionType;
    @ApiProperty({ enum: TransactionStatus }) status!: TransactionStatus;
    @ApiProperty() description!: string;
    @ApiProperty({ description: 'In paise/cents' }) amount!: number;
    @ApiProperty() currency!: string;
    @ApiProperty() creditsAdded!: number;
    @ApiProperty() createdAt!: Date;
}
import { ApiProperty } from "@nestjs/swagger";
import { TransactionResponseDto } from "./transactionResponse.dto";

export class TransactionListResponseDto {
    @ApiProperty({ type: [TransactionResponseDto] }) items!: TransactionResponseDto[];
    @ApiProperty() total!: number;
    @ApiProperty() page!: number;
    @ApiProperty() limit!: number;
}
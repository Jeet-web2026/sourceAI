import { ApiProperty } from "@nestjs/swagger";

export class CheckoutResponseDto {
    @ApiProperty({ example: 'https://checkout.example.com/session/abc123' })
    checkoutUrl!: string;
}
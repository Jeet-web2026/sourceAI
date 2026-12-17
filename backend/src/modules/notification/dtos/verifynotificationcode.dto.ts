import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class VerifyNotificationCodeDto {
    @ApiPropertyOptional({ example: "123456" })
    @IsString()
    @IsNotEmpty()
    token!: string;
}
import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsBoolean, ValidateIf } from "class-validator";

export class UpdateNotificationDto {
    @ApiPropertyOptional({ example: true })
    @ValidateIf((_, value) => value !== undefined)
    @IsBoolean()
    emailNotifications?: boolean;

    @ApiPropertyOptional({ example: false })
    @ValidateIf((_, value) => value !== undefined)
    @IsBoolean()
    productUpdates?: boolean;
}
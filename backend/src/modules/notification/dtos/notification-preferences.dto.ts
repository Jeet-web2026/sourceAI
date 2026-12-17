import { ApiProperty } from "@nestjs/swagger";

export class NotificationPreferencesDto {
    @ApiProperty({ example: true })
    emailNotifications!: boolean;

    @ApiProperty({ example: false })
    productUpdates!: boolean;
}
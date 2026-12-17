import { Body, Controller, Get, Patch, Post, Req, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../../auth/guard/jwt-auth.guard";
import { NotificationService } from "../services/notification.service";
import { UpdateNotificationDto } from "../dtos/updatenotification.dto";
import { ApiBadRequestResponse, ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from "@nestjs/swagger";
import { NotificationPreferencesDto } from "../dtos/notification-preferences.dto";
import { VerifyNotificationCodeDto } from "../dtos/verifynotificationcode.dto";
import { AuthenticatedRequest } from "../../../common/types/authenticated-request";

@ApiTags("Notification")
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: "Missing or invalid token" })
@Controller({ path: "notification", version: "1" })
@UseGuards(JwtAuthGuard)
export class NotificationController {
    constructor(private readonly notificationService: NotificationService) { }

    @Get("preferences")
    @ApiOperation({ summary: "Get my notification preferences" })
    @ApiOkResponse({ type: NotificationPreferencesDto })
    public getPreferences(@Req() req: AuthenticatedRequest) {
        return this.notificationService.getPreferences(req.user.id);
    }

    @Patch("preferences")
    @ApiOperation({ summary: "Update my notification preferences" })
    @ApiOkResponse({ type: NotificationPreferencesDto })
    @ApiBadRequestResponse({ description: "Validation failed" })
    public updatePreferences(@Req() req: AuthenticatedRequest, @Body() dto: UpdateNotificationDto) {
        return this.notificationService.updatePreferences(req.user.id, dto);
    }

    @Post("verify")
    @ApiOperation({ summary: "Verify the notification code" })
    @ApiBadRequestResponse({ description: "Validation failed" })
    public verify(@Body() dto: VerifyNotificationCodeDto) {
        return this.notificationService.verify(dto.token);
    }
}
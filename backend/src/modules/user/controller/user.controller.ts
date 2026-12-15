import { Controller, Get, HttpCode, HttpStatus, UseGuards } from "@nestjs/common";
import { UserService } from "../services/user.service";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { ApiStandardErrorResponses } from "../../auth/helper/auth-swagger.helper";
import { JwtAuthGuard } from "../../auth/guard/jwt-auth.guard";
import { CurrentUser } from "../../auth/decorators/current-user.decorator";
import { User } from "../model/user.entity";
import { ApiResponseDto } from "../../../common/dto/api-response.dto";
import { plainToInstance } from "class-transformer";
import { UserSummaryDto } from "../dtos/userSummary.dto";

@ApiTags('User')
@ApiStandardErrorResponses()
@Controller({
    path: "user",
    version: "1"
})
export class UserController {
    constructor(private userService: UserService) { }

    @Get('/me')
    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Fetch current user data' })
    public async me(@CurrentUser() user: User) {
        return ApiResponseDto.success(
            plainToInstance(UserSummaryDto, user, { excludeExtraneousValues: true }),
            'Current user fetched successfully',
            HttpStatus.OK,
        );
    }
}
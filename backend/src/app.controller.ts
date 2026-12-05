import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { ApiResponseDto } from './common/dto/api-response.dto';
import { SuccessMessage } from './common/enums/responseMessages.enum';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('/health')
  getHealthDetails(): object {
    return ApiResponseDto.success(
      this.appService.getHealthDetails(),
      SuccessMessage.HEALTH_OK,
    );
  }
}

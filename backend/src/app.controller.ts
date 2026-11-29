import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { ApiResponseDto } from './common/dto/api-response.dto';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get("/health")
  getHealthDetails(): Object {
    const response = this.appService.getHealthDetails();
    return ApiResponseDto.success(response, "Health is ok");
  }
}

import { HttpAdapterHost, NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GlobalResponseHandler } from './common/response/globalResponse.interceptor';
import { AllExceptionsFilter } from './common/exceptions/globalHttp.exception';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  const httpAdapterHost = app.get(HttpAdapterHost);

  app.enableVersioning({
    type: VersioningType.URI,
  });

  app.setGlobalPrefix('api');

  app.enableCors({
    origin: [config.get<string>('FRONTEND_URI')],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      forbidNonWhitelisted: true,
      whitelist: true,
    }),
  );

  app.useGlobalInterceptors(new GlobalResponseHandler());
  app.useGlobalFilters(new AllExceptionsFilter());

  await app.listen(config.get<string>('PORT') ?? 3000);
}
bootstrap();

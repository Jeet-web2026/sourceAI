import { BadRequestException, Module, ValidationPipe } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import { ValidationErrorFormatter } from './common/providers/validation-error.formatter';
import { APP_PIPE } from '@nestjs/core';

@Module({
  imports: [
    AuthModule,
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath:
        process.env.NODE_ENV === 'development' ? '.env.development' : '.env',
    }),
  ],
  controllers: [AppController],
  providers: [
    AppService,
    ValidationErrorFormatter,
    {
      provide: APP_PIPE,
      inject: [ValidationErrorFormatter],
      useFactory: (formatter: ValidationErrorFormatter) =>
        new ValidationPipe({
          transform: true,
          whitelist: true,
          forbidNonWhitelisted: true,
          exceptionFactory: (errors) =>
            new BadRequestException({
              message: 'Validation failed',
              errors: formatter.format(errors),
            }),
        }),
    },
  ],
})
export class AppModule {}

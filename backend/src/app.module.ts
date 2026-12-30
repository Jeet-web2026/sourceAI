import { BadRequestException, Module, ValidationPipe } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ValidationErrorFormatter } from './common/providers/validation-error.formatter';
import { APP_PIPE } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Env, validateEnv } from './common/config/env.schema';
import { UserModule } from './modules/user/user.module';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { RedisModule } from './common/modules/redis.module';
import { MailModule } from './common/modules/mail.module';
import { NotificationModule } from './modules/notification/notification.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { PlanModule } from './modules/plans/plan.module';
import { BillingModule } from './modules/billing/billing.module';

@Module({
  imports: [
    AuthModule,
    RedisModule,
    MailModule,
    UserModule,
    NotificationModule,
    PaymentsModule,
    PlanModule,
    BillingModule,
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath:
        process.env.NODE_ENV === 'development' ? '.env.development' : '.env',
      validate: validateEnv,
    }),
    EventEmitterModule.forRoot(),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        type: 'postgres',
        url: config.get('DATABASE_URL', { infer: true }),
        ssl: { rejectUnauthorized: false },
        autoLoadEntities: true,
        synchronize: config.get('NODE_ENV', { infer: true }) !== 'production',
      }),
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
  exports: [],
})
export class AppModule {}

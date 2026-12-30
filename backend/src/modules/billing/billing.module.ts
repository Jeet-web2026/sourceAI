import { Module } from '@nestjs/common';
import { BillingController } from './controller/billing.controller';
import { BillingService } from './services/billing.service';
import { UserModule } from '../user/user.module';
import { UserRegisteredListener } from '../../common/listner/user-registered.listener';
import { PlanModule } from '../plans/plan.module';

@Module({
  imports: [UserModule, PlanModule],
  exports: [],
  providers: [BillingService, UserRegisteredListener],
  controllers: [BillingController],
})
export class BillingModule {}

import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Plans } from './model/plan.entity';
import { PlanFeature } from './model/plan-feature.entity';
import { PlanController } from './controllers/plan.controller';
import { PlansService } from './services/plan.service';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([Plans, PlanFeature])],
  controllers: [PlanController],
  providers: [PlansService],
  exports: [TypeOrmModule],
})
export class PlanModule {}

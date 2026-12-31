import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { DataSource } from 'typeorm';

import { UserRegisteredEvent } from '../events/user-registered.event';
import { Plans } from '../../modules/plans/model/plan.entity';
import { UserSubscription } from '../../modules/user/model/user-subscription.entity';
import {
  TransactionStatus,
  TransactionType,
  UserPaymentTransaction,
} from '../../modules/user/model/user-payment-transaction.entity';

@Injectable()
export class UserRegisteredListener {
  constructor(private readonly dataSource: DataSource) {}

  private readonly logger = new Logger(UserRegisteredListener.name);

  @OnEvent(UserRegisteredEvent.NAME)
  async handle({ userId }: UserRegisteredEvent): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      this.logger.log(`user.registered received: ${userId}`);
      if (await manager.existsBy(UserSubscription, { userId })) return;

      const plan = await manager.findOneByOrFail(Plans, { code: 'free' });

      const resetAt = new Date();
      resetAt.setMonth(resetAt.getMonth() + 1);

      await manager.save(
        manager.create(UserSubscription, {
          userId,
          planId: plan.id,
          monthlyCredits: plan.credits,
          creditsResetAt: resetAt,
        }),
      );

      await manager.save(
        manager.create(UserPaymentTransaction, {
          userId,
          planId: plan.id,
          type: TransactionType.SUBSCRIPTION,
          status: TransactionStatus.PAID,
          description: plan.description,
          amount: plan.planPrice ?? 0,
          currency: plan.currency,
          provider: null,
        }),
      );
    });
  }
}

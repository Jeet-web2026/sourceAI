import { DataSource, FindOptionsWhere } from 'typeorm';
import { Plans } from '../../plans/model/plan.entity';
import {
  TransactionStatus,
  UserPaymentTransaction,
} from '../../user/model/user-payment-transaction.entity';
import {
  SubscriptionStatus,
  UserSubscription,
} from '../../user/model/user-subscription.entity';

export function activatePlan(
  dataSource: DataSource,
  where: FindOptionsWhere<UserPaymentTransaction>,
): Promise<void> {
  return dataSource.transaction(async (manager) => {
    // Only a pending payment can be activated, so repeat calls do nothing
    const { affected } = await manager.update(
      UserPaymentTransaction,
      { ...where, status: TransactionStatus.PENDING },
      { status: TransactionStatus.PAID },
    );
    if (!affected) return;

    const payment = await manager.findOneByOrFail(
      UserPaymentTransaction,
      where,
    );
    const plan = await manager.findOneByOrFail(Plans, { id: payment.planId! });

    const periodEnd = new Date();
    periodEnd.setDate(periodEnd.getDate() + (plan.validityDays ?? 30));

    await manager.upsert(
      UserSubscription,
      {
        userId: payment.userId,
        planId: plan.id,
        status: SubscriptionStatus.ACTIVE,
        provider: payment.provider,
        currentPeriodEnd: periodEnd,
        cancelAtPeriodEnd: true, // one-time payment, no auto-renewal
      },
      ['userId'],
    );
  });
}

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserSubscription } from '../../user/model/user-subscription.entity';
import {
  And,
  FindOperator,
  ILike,
  LessThan,
  MoreThan,
  MoreThanOrEqual,
  Repository,
} from 'typeorm';
import {
  TransactionStatus,
  TransactionType,
  UserPaymentTransaction,
} from '../../user/model/user-payment-transaction.entity';
import { TransactionListResponseDto } from '../dtos/transactionListResponse.dto';
import { CurrentSubscriptionResponseDto } from '../dtos/currentPlan.dto';
import { TransactionQueryDto } from '../dtos/transactionQuery.dto';
import { Plans } from '../../plans/model/plan.entity';

@Injectable()
export class BillingService {
  constructor(
    @InjectRepository(UserSubscription)
    private readonly subscriptionRepo: Repository<UserSubscription>,
    @InjectRepository(UserPaymentTransaction)
    private readonly transactionRepo: Repository<UserPaymentTransaction>,
    @InjectRepository(Plans)
    private readonly planRepo: Repository<Plans>,
  ) { }

  async getCurrentPlan(
    userId: string,
  ): Promise<CurrentSubscriptionResponseDto> {
    const sub = await this.subscriptionRepo.findOne({
      where: { userId },
      relations: { plan: true },
    });
    if (!sub) return { subscription: null };

    const lastPayment = await this.transactionRepo.findOne({
      where: {
        userId,
        planId: sub.planId,
        type: TransactionType.SUBSCRIPTION,
        status: TransactionStatus.PAID,
      },
      order: { createdAt: 'DESC' },
    });

    const creditsTotal = sub.monthlyCredits + sub.extraCredits;

    const nextPlan = await this.planRepo.findOne({
      where: { isActive: true, sortOrder: MoreThan(sub.plan.sortOrder) },
      order: { sortOrder: 'ASC' },
      relations: { features: true },
    });

    return {
      subscription: {
        planName: sub.plan.planName,
        status: sub.status,
        amount: lastPayment?.amount ?? null,
        currency: lastPayment?.currency ?? null,
        renewsAt: sub.currentPeriodEnd,
        cancelAtPeriodEnd: sub.cancelAtPeriodEnd,
        creditsTotal,
        creditsUsed: sub.creditsUsed,
        creditsAvailable: Math.max(creditsTotal - sub.creditsUsed, 0),
        creditsResetAt: sub.creditsResetAt,
        nxtPlan: nextPlan?.id ?? null,
        nxtPlanPrice: nextPlan?.planPrice ?? 0,
        nxtPlanName: nextPlan?.planName ?? null,
        nxtPlanFeatures: nextPlan?.features
          ?.sort((a, b) => a.sortOrder - b.sortOrder)
          .slice(-3)
          .map((feature) => feature.title) ?? null,
        nxtPlanCode: nextPlan?.code ?? null
      },
    };
  }

  async getTransactions(
    userId: string,
    { month, search, page, limit }: TransactionQueryDto,
  ): Promise<TransactionListResponseDto> {
    let createdAt: FindOperator<Date> | undefined;
    if (month) {
      const [year, m] = month.split('-').map(Number);
      createdAt = And(
        MoreThanOrEqual(new Date(Date.UTC(year, m - 1, 1))),
        LessThan(new Date(Date.UTC(year, m, 1))),
      );
    }

    const [rows, total] = await this.transactionRepo.findAndCount({
      where: {
        userId,
        ...(createdAt && { createdAt }),
        ...(search && { description: ILike(`%${search}%`) }),
      },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    const items = rows.map((t) => ({
      id: t.id,
      type: t.type,
      status: t.status,
      description: t.description,
      amount: t.amount,
      currency: t.currency,
      creditsAdded: t.creditsAdded,
      createdAt: t.createdAt,
    }));

    return { items, total, page, limit };
  }
}

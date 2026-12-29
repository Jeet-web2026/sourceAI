import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { UserSubscription } from "../../user/model/user-subscription.entity";
import { And, ILike, LessThan, MoreThanOrEqual, Repository } from "typeorm";
import { TransactionStatus, TransactionType, UserPaymentTransaction } from "../../user/model/user-payment-transaction.entity";
import { TransactionListResponseDto } from "../dtos/transactionListResponse.dto";
import { CurrentSubscriptionResponseDto } from "../dtos/currentPlan.dto";
import { TransactionQueryDto } from "../dtos/transactionQuery.dto";

@Injectable()
export class BillingService {
    constructor(
        @InjectRepository(UserSubscription)
        private readonly subscriptionRepo: Repository<UserSubscription>,
        @InjectRepository(UserPaymentTransaction)
        private readonly transactionRepo: Repository<UserPaymentTransaction>,
    ) { }

    async getCurrentPlan(userId: string): Promise<CurrentSubscriptionResponseDto> {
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
            },
        };
    }

    async getTransactions(
        userId: string,
        { month, search, page, limit }: TransactionQueryDto,
    ): Promise<TransactionListResponseDto> {
        let createdAt;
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
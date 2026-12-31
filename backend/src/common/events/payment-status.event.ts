import { TransactionStatus } from "../../modules/user/model/user-payment-transaction.entity";

export class PaymentStatusEvent {
    static readonly NAME = 'payment.status';

    constructor(
        public readonly transactionId: string,
        public readonly status: TransactionStatus,
        public readonly paymentId?: string,
        public readonly periodEnd?: Date,
        public readonly reason?: string,
    ) { }
}
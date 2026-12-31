import { Injectable, Logger } from "@nestjs/common";
import { DataSource } from "typeorm";
import { MailService } from "../providers/mail.service";
import { PaymentStatusEvent } from "../events/payment-status.event";
import { OnEvent } from "@nestjs/event-emitter";
import { TransactionStatus, UserPaymentTransaction } from "../../modules/user/model/user-payment-transaction.entity";
import { User } from "../../modules/user/model/user.entity";
import { Plans } from "../../modules/plans/model/plan.entity";
import { paymentEmail, PaymentEmailData } from "../../modules/payments/receipts/payment-email";
import { buildReceiptPdf } from '../../modules/payments/receipts/receipt-pdf';

@Injectable()
export class PaymentStatusListener {
  private readonly logger = new Logger(PaymentStatusListener.name);

  constructor(
    private readonly dataSource: DataSource,
    private readonly mailService: MailService,
  ) {}

  @OnEvent(PaymentStatusEvent.NAME, { async: true })
  async handle(event: PaymentStatusEvent) {
    try {
      const { manager } = this.dataSource;
      const payment = await manager.findOneByOrFail(UserPaymentTransaction, { id: event.transactionId });
      const user = await manager.findOneByOrFail(User, { id: payment.userId });
      const plan = await manager.findOneByOrFail(Plans, { id: payment.planId! });

      const data: PaymentEmailData = {
        status: event.status,
        name: user.name,
        planName: plan.planName,
        amount: payment.amount,
        currency: payment.currency,
        orderId: payment.providerPaymentId!,
        paymentId: event.paymentId,
        periodEnd: event.periodEnd,
        reason: event.reason,
      };

      const attachments =
        event.status === TransactionStatus.PAID
          ? [{
              filename: `receipt-${payment.id}.pdf`,
              content: await buildReceiptPdf({
                ...data,
                receiptNo: payment.id,
                date: new Date(),
                email: user.email,
                paymentId: event.paymentId!,
                periodEnd: event.periodEnd!,
              }),
            }]
          : [];

      await this.mailService.sendMail({ to: user.email, ...paymentEmail(data), attachments });
    } catch (error) {
      this.logger.error(`Payment email failed for ${event.transactionId}`, (error as Error).stack);
    }
  }
}
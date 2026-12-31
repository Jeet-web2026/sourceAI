import { TransactionStatus } from '../../user/model/user-payment-transaction.entity';
import { formatDate, formatMoney } from './receipt-pdf';


const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export interface PaymentEmailData {
  status: TransactionStatus;
  name: string;
  planName: string;
  amount: number;
  currency: string;
  orderId: string;
  paymentId?: string;
  periodEnd?: Date;
  reason?: string;
}

const CONTENT = {
  [TransactionStatus.PAID]: {
    subject: 'Payment successful', icon: '✓', color: '#16a34a', tint: '#f0fdf4',
    message: 'Your subscription is now active. Your receipt is attached as a PDF.',
  },
  [TransactionStatus.FAILED]: {
    subject: 'Payment failed', icon: '✕', color: '#dc2626', tint: '#fef2f2',
    message: 'Your payment did not go through. If money was debited, contact our support team.',
  },
  [TransactionStatus.CANCELLED]: {
    subject: 'Payment cancelled', icon: '!', color: '#ea580c', tint: '#fff7ed',
    message: 'You cancelled the payment. You can try again from your dashboard.',
  },
};

export function paymentEmail(data: PaymentEmailData) {
  const content = CONTENT[data.status as keyof typeof CONTENT];

  const row = (label: string, value?: string) =>
    value
      ? `<tr>
          <td style="padding:12px 0;border-bottom:1px solid #f1f1f1;color:#737373;font-size:13px">${label}</td>
          <td style="padding:12px 0;border-bottom:1px solid #f1f1f1;text-align:right;font-size:13px;font-weight:600;word-break:break-all">${escapeHtml(value)}</td>
        </tr>`
      : '';

  return {
    subject: `${content.subject}: SourceSense.ai ${data.planName}`,
    html: `
    <div style="background:#f5f5f4;padding:32px 12px;font-family:Arial,sans-serif;color:#0a0a0a">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;margin:0 auto;background:#fff;border:1px solid #e5e5e5;border-radius:8px">
        <tr><td style="background:#0a0a0a;padding:20px 28px;border-radius:8px 8px 0 0;color:#fff;font-family:Georgia,serif;font-size:20px">
          SourceSense<span style="color:#facc15">.ai</span>
        </td></tr>
        <tr><td style="padding:32px 28px 8px;text-align:center">
          <div style="display:inline-block;width:48px;height:48px;line-height:48px;border-radius:24px;background:${content.tint};color:${content.color};font-size:22px;font-weight:bold">${content.icon}</div>
          <h1 style="margin:16px 0 4px;font-size:20px">${content.subject}</h1>
          <div style="font-size:32px;font-weight:bold;color:${content.color}">${formatMoney(data.amount, data.currency)}</div>
        </td></tr>
        <tr><td style="padding:16px 28px 28px">
          <p style="font-size:14px;line-height:22px">Hi ${escapeHtml(data.name)},<br>${content.message}</p>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
            ${row('Plan', data.planName)}
            ${row('Order ID', data.orderId)}
            ${row('Payment ID', data.paymentId)}
            ${row('Valid until', data.periodEnd && formatDate(data.periodEnd))}
            ${row('Reason', data.reason)}
          </table>
        </td></tr>
      </table>
      <p style="text-align:center;color:#a3a3a3;font-size:12px">© ${new Date().getFullYear()} SourceSense.ai</p>
    </div>`,
  };

}
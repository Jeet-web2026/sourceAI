// eslint-disable-next-line @typescript-eslint/no-require-imports
import PDFDocument = require('pdfkit');
/* eslint-disable @typescript-eslint/no-require-imports */
// makes Vercel bundle the font files pdfkit loads at runtime
require('pdfkit/standard-fonts/Helvetica');
require('pdfkit/standard-fonts/HelveticaBold');
require('pdfkit/standard-fonts/TimesBold');
/* eslint-enable @typescript-eslint/no-require-imports */

export interface ReceiptData {
  receiptNo: string;
  date: Date;
  name: string;
  email: string;
  planName: string;
  amount: number;
  currency: string;
  orderId: string;
  paymentId: string;
  periodEnd: Date;
}

export const formatDate = (d: Date) =>
  d.toLocaleDateString('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' });

export const formatMoney = (minor: number, currency: string) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency, currencyDisplay: 'code' })
    .format(minor / 100);

export function buildReceiptPdf(data: ReceiptData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.rect(0, 0, 595, 110).fill('#0a0a0a');
    doc.fillColor('#fff').font('Times-Bold').fontSize(24).text('SourceSense.ai', 50, 45);
    doc.font('Helvetica').fontSize(12).text('RECEIPT', 345, 50, { width: 200, align: 'right' });
    doc.rect(0, 110, 595, 4).fill('#facc15');

    doc.roundedRect(50, 145, 495, 80, 6).fill('#f0fdf4');
    doc.fillColor('#666').font('Helvetica').fontSize(10).text('Amount paid', 70, 163);
    doc.fillColor('#16a34a').font('Helvetica-Bold').fontSize(26)
      .text(formatMoney(data.amount, data.currency), 70, 182);

    let y = 260;
    const section = (title: string, rows: [string, string][]) => {
      doc.fillColor('#000').font('Helvetica-Bold').fontSize(12).text(title, 50, y);
      y += 24;
      for (const [label, value] of rows) {
        doc.font('Helvetica').fontSize(10).fillColor('#737373').text(label, 50, y);
        doc.fillColor('#0a0a0a').text(value, 200, y, { width: 345, align: 'right' });
        y = doc.y + 8;
        doc.moveTo(50, y).lineTo(545, y).lineWidth(0.5).stroke('#e5e5e5');
        y += 10;
      }
      y += 18;
    };

    section('Billed to', [['Name', data.name], ['Email', data.email]]);
    section('Subscription', [['Plan', data.planName], ['Valid until', formatDate(data.periodEnd)]]);
    section('Payment details', [
      ['Receipt no.', data.receiptNo],
      ['Date', formatDate(data.date)],
      ['Order ID', data.orderId],
      ['Payment ID', data.paymentId],
    ]);

    doc.fillColor('#a3a3a3').fontSize(9)
      .text('Thank you for choosing SourceSense.ai', 50, 760, { width: 495, align: 'center' });
    doc.end();
  });
}
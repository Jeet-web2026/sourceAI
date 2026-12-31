import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SentMessageInfo } from 'nodemailer';
import type { Attachment, Transporter } from 'nodemailer';
import { MAIL_TRANSPORTER } from './mail.provider';

export interface SendMailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  from?: string;
  attachments? : Attachment[];
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly defaultFrom: string;

  constructor(
    @Inject(MAIL_TRANSPORTER) private readonly transporter: Transporter,
    private readonly configService: ConfigService,
  ) {
    this.defaultFrom =
      this.configService.get<string>('MAIL_FROM') ??
      '"No Reply" <no-reply@example.com>';
  }

  async sendMail(options: SendMailOptions): Promise<SentMessageInfo> {
    try {
      const info = await this.transporter.sendMail({
        from: options.from ?? this.defaultFrom,
        to: options.to,
        subject: options.subject,
        text: options.text ?? this.stripHtml(options.html),
        html: options.html,
        attachments: options.attachments,
      });

      this.logger.log(
        `Email sent to ${Array.isArray(options.to) ? options.to.join(', ') : options.to} (id: ${info.messageId})`,
      );
      return info;
    } catch (error) {
      this.logger.error(
        `Failed to send email to ${Array.isArray(options.to) ? options.to.join(', ') : options.to}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  private stripHtml(html: string): string {
    return html
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
}

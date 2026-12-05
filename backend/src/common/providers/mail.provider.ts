import { Logger, Provider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { Transporter } from 'nodemailer';

export const MAIL_TRANSPORTER = 'MAIL_TRANSPORTER';

export const mailTransporterProvider: Provider<Transporter> = {
  provide: MAIL_TRANSPORTER,
  inject: [ConfigService],
  useFactory: (configService: ConfigService): Transporter => {
    const logger = new Logger('MailTransporterProvider');

    const host = configService.get<string>('SMTP_HOST');
    const port = Number(configService.get<string>('SMTP_PORT') ?? 587);
    const secure =
      configService.get<string>('SMTP_SECURE') === 'true' || port === 465;
    const user = configService.get<string>('SMTP_USER');
    const pass = configService.get<string>('SMTP_PASS');

    if (!host) {
      throw new Error('SMTP_HOST is not configured');
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: user && pass ? { user, pass } : undefined,
    });

    transporter.verify((error) => {
      if (error) {
        logger.error(`SMTP connection failed: ${error.message}`, error.stack);
      } else {
        logger.log(`SMTP connected (${host}:${port})`);
      }
    });

    return transporter;
  },
};

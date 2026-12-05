import { Inject, Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import Redis from 'ioredis';
import { REDIS_CLIENT } from '../providers/redisClient.provider';
import { SendingEmailToUserEvent } from '../events/sendingEmail.event';
import { EmailVerificationRedisData } from '../../modules/auth/services/auth.service';
import { MailService } from '../providers/mail.service';
import { verifyEmailTemplate } from '../templates/verify-email.template';

@Injectable()
export class SendingEmailToUserListner {
  private readonly logger = new Logger(SendingEmailToUserListner.name);

  constructor(
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
    private readonly mailService: MailService,
  ) {}

  @OnEvent(SendingEmailToUserEvent.eventName, { async: true })
  async handleSendingEmailToUser(
    event: SendingEmailToUserEvent,
  ): Promise<void> {
    const redisKey = `email-verification:${event.userId}`;

    try {
      const rawData = await this.redis.get(redisKey);
      if (!rawData) {
        this.logger.warn(
          `No verification record found in Redis for key "${redisKey}" (${event.email})`,
        );
        return;
      }

      const storedData = JSON.parse(rawData) as EmailVerificationRedisData;

      await this.sendVerificationEmail({
        to: storedData.email,
        name: storedData.name,
        code: storedData.verificationToken,
      });

      this.logger.log(`Verification email sent to ${storedData.email}`);
    } catch (error) {
      this.logger.error(
        `Failed to send verification email to ${event.email}`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  private async sendVerificationEmail(payload: {
    to: string;
    name: string;
    code: string;
  }): Promise<void> {
    await this.mailService.sendMail({
      to: payload.to,
      subject: 'Verify your email address',
      html: verifyEmailTemplate(payload.name, payload.code),
      text: `Hi ${payload.name}, your verification code is ${payload.code}. It expires in 10 minutes.`,
    });
  }
}

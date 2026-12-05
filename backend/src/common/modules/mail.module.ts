import { Global, Module } from '@nestjs/common';
import {
  MAIL_TRANSPORTER,
  mailTransporterProvider,
} from '../providers/mail.provider';
import { MailService } from '../providers/mail.service';

@Global()
@Module({
  providers: [mailTransporterProvider, MailService],
  exports: [MailService, MAIL_TRANSPORTER],
})
export class MailModule {}

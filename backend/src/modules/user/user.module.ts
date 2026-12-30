import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './model/user.entity';
import { UserService } from './services/user.service';
import { UserController } from './controller/user.controller';
import { UserSubscription } from './model/user-subscription.entity';
import { UserPaymentTransaction } from './model/user-payment-transaction.entity';

@Module({
  providers: [UserService],
  controllers: [UserController],
  imports: [
    TypeOrmModule.forFeature([User, UserSubscription, UserPaymentTransaction]),
  ],
  exports: [UserService, TypeOrmModule],
})
export class UserModule {}

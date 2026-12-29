import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { SignInRequestDto } from '../dtos/signinRequest.dto';
import { UserService } from '../../user/services/user.service';
import { SignUpRequestDto } from '../dtos/signUpRequest.dto';
import {
  ErrorMessage,
  NotfoundMessage,
} from '../../../common/enums/responseMessages.enum';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { SendingEmailToUserEvent } from '../../../common/events/sendingEmail.event';
import { REDIS_CLIENT } from '../../../common/providers/redisClient.provider';
import Redis from 'ioredis';
import { randomBytes, randomInt, randomUUID } from 'crypto';
import { ConfigService } from '@nestjs/config';
import { VerifyEmailDto } from '../dtos/verifyEmail.dto';
import { JwtService } from '@nestjs/jwt';
import { User } from '../../user/model/user.entity';
import { runInBackground } from '../../../common/utils/run-in-background';
import { GoogleUser } from '../interfaces/googleuser.interface';
import { UserRegisteredEvent } from '../../../common/events/user-registered.event';

export interface EmailVerificationRedisData {
  userId: string;
  email: string;
  name: string;
  verificationToken: string;
  createdAt: string;
}

export interface AuthTokenPayload {
  sub: string;
  email: string;
  role?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly eventService: EventEmitter2,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
    private readonly configService: ConfigService,
    private readonly jwtService: JwtService,
  ) { }

  public async signIn(signInDto: SignInRequestDto) {
    const user = await this.userService.findOne(undefined, signInDto.email);

    if (user) {
      const verificationToken = this.createVerificationToken();
      await this.savedataInRedis(user, verificationToken);
      this.sendEmail(user, verificationToken);

      return user;
    }
    return null;
  }

  async googleLogin(user: GoogleUser) {
    const normalizedEmail = user.email.trim().toLowerCase();
    let existingUser: User | null = null;

    try {
      existingUser = await this.userService.findOne(undefined, normalizedEmail);
    } catch (error) {
      if (!(error instanceof NotFoundException)) throw error;
    }

    if (!existingUser) {
      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');

      const time = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
      const date = pad(now.getDate());
      const month = pad(now.getMonth() + 1);
      const name = user.name.replace(/\s+/g, '').slice(0, 10);
      const random = randomBytes(16).toString('hex');

      existingUser = await this.userService.create({
        name: user.name,
        email: normalizedEmail,
        password: `${time}${date}${month}${name}${random}`
      });

      await this.emitUserRegistered(existingUser.id);
    } else {
      await this.userService.update(existingUser.id, {
        lastLoginAt: new Date(),
        ...(!existingUser.isEmailVerified && {
          isEmailVerified: true,
          password: randomBytes(32).toString('hex'),
        }),
      });
    }

    const { ...safeUser } = {
      ...existingUser,
      isEmailVerified: true,
    };

    const { accessToken, refreshToken } =
      await this.generateAuthTokens(safeUser);

    return { accessToken, refreshToken, user: safeUser };
  }

  public async signUp(signUpDto: SignUpRequestDto) {
    const normalizedEmail = signUpDto.email.trim().toLowerCase();

    try {
      await this.userService.findOne(undefined, normalizedEmail);
      throw new ConflictException(ErrorMessage.USER_ALREADY_EXISTS);
    } catch (error) {
      if (!(error instanceof NotFoundException)) {
        throw error;
      }
    }

    const createdUser = await this.userService.create({
      ...signUpDto,
      email: normalizedEmail,
    });

    const verificationToken = this.createVerificationToken();

    await this.savedataInRedis(createdUser, verificationToken);
    this.sendEmail(createdUser, verificationToken);

    return createdUser;
  }

  public async verifyEmail(verifyEmailDto: VerifyEmailDto) {
    const { userId, code } = verifyEmailDto;
    const redisKey = `email-verification:${userId}`;

    const rawData = await this.redis.get(redisKey);
    if (!rawData) {
      throw new BadRequestException(
        ErrorMessage.INVALID_VERIFICATION_CODE_OR_EXPIRED,
      );
    }

    const storedData = JSON.parse(rawData) as EmailVerificationRedisData;

    if (storedData.verificationToken !== code) {
      throw new BadRequestException(
        ErrorMessage.INVALID_VERIFICATION_CODE_OR_EXPIRED,
      );
    }

    const user = await this.userService.findOne(userId);
    if (!user) {
      throw new NotFoundException(NotfoundMessage.USER_NOT_FOUND);
    }

    await this.userService.markEmailAsVerified(userId);
    await this.emitUserRegistered(userId);
    await this.redis.del(redisKey);

    const verifiedUser = {
      ...user,
      isEmailVerified: true,
    };
    const { ...safeUser } = verifiedUser;

    const { accessToken, refreshToken } =
      await this.generateAuthTokens(verifiedUser);

    return {
      accessToken,
      refreshToken,
      user: safeUser,
    };
  }

  public async resendVerificationToken(email: string) {
    const user = await this.userService.findOne(undefined, email);

    const verificationToken = this.createVerificationToken();
    await this.savedataInRedis(user, verificationToken);
    this.sendEmail(user, verificationToken);

    return user;
  }

  public async refreshTokens(token: string) {
    let payload: { sub: string };
    try {
      payload = await this.jwtService.verifyAsync(token, {
        secret: this.configService.getOrThrow('JWT_REFRESH_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const user = await this.userService.findOne(payload.sub, undefined);
    if (!user) throw new NotFoundException('User not found');

    const tokens = this.generateAuthTokens(user);

    return {
      tokens,
      user,
    };
  }

  public async emitUserRegistered(userId: string): Promise<void> {
    console.log("demo")
    runInBackground(
      this.eventService.emitAsync(
        UserRegisteredEvent.NAME,
        new UserRegisteredEvent(userId)
      ),
      'fresh registration',
    );
  }

  private async savedataInRedis(createdUser: User, verificationToken: string) {
    const verificationPayload: EmailVerificationRedisData = {
      userId: createdUser.id,
      email: createdUser.email,
      name: createdUser.name,
      verificationToken,
      createdAt: new Date().toISOString(),
    };

    await this.redis.set(
      `email-verification:${createdUser.id}`,
      JSON.stringify(verificationPayload),
      'EX',
      this.configService.get<number>('REDISTOKEN_STORAGE_TIME', 7) * 60,
    );
  }

  private sendEmail(createdUser: User, verificationToken: string) {
    runInBackground(
      this.eventService.emitAsync(
        SendingEmailToUserEvent.eventName,
        new SendingEmailToUserEvent(
          createdUser.id,
          createdUser.email,
          createdUser.name,
          verificationToken,
        ),
      ),
      'verification email',
    );
  }

  private createVerificationToken(): string {
    return randomInt(0, 1_000_000).toString().padStart(6, '0');
  }

  public async generateAuthTokens(user: {
    id: string;
    email: string;
    role?: string;
  }): Promise<AuthTokens> {
    const basePayload: AuthTokenPayload = {
      sub: user.id,
      email: user.email,
      ...(user.role ? { role: user.role } : {}),
    };

    const accessSecret =
      this.configService.getOrThrow<string>('JWT_ACCESS_SECRET');
    const refreshSecret =
      this.configService.getOrThrow<string>('JWT_REFRESH_SECRET');
    const accessExpiresIn = this.configService.get<string>(
      'JWT_ACCESS_EXPIRES_IN',
      '15m',
    );
    const refreshExpiresIn = this.configService.get<string>(
      'JWT_REFRESH_EXPIRES_IN',
      '7d',
    );

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(
        { ...basePayload, type: 'access', jti: randomUUID() },
        {
          secret: accessSecret,
          expiresIn: accessExpiresIn as never,
        },
      ),
      this.jwtService.signAsync(
        { ...basePayload, type: 'refresh', jti: randomUUID() },
        {
          secret: refreshSecret,
          expiresIn: refreshExpiresIn as never,
        },
      ),
    ]);

    return {
      accessToken,
      refreshToken,
    };
  }
}

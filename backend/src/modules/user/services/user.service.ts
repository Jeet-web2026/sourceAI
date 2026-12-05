import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../model/user.entity';
import * as bcrypt from 'bcrypt';
import {
  GeneralErrorMessage,
  NotfoundMessage,
} from '../../../common/enums/responseMessages.enum';
import { SignUpRequestDto } from '../../auth/dtos/signUpRequest.dto';

export interface UpdateUserDto {
  name?: string;
  email?: string;
  lastLoginAt?: Date | null;
  isEmailVerified?: boolean;
  emailVerifiedAt?: Date | null;
}

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async findAll(): Promise<User[]> {
    return this.userRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id?: string, email?: string): Promise<User> {
    if (id) {
      const user = await this.userRepository.findOne({ where: { id } });
      if (!user) {
        throw new NotFoundException(NotfoundMessage.CREDENTIAL_MISMATCH);
      }
      return user;
    }

    if (email) {
      const normalizedEmail = email.trim().toLowerCase();
      const user = await this.userRepository.findOne({
        where: { email: normalizedEmail },
      });
      if (!user) {
        throw new NotFoundException(NotfoundMessage.CREDENTIAL_MISMATCH);
      }
      return user;
    }

    throw new BadRequestException(GeneralErrorMessage.REQUIRED_FIELD_MISSING);
  }

  async create(dto: SignUpRequestDto): Promise<User> {
    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = this.userRepository.create({
      name: dto.name,
      email: dto.email,
      password: hashedPassword,
      signedUpAt: new Date(),
    });
    return await this.userRepository.save(user);
  }

  async update(id: string, dto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id);
    if (dto.name !== undefined) user.name = dto.name;
    if (dto.email !== undefined) user.email = dto.email;
    if (dto.lastLoginAt !== undefined) user.lastLoginAt = dto.lastLoginAt;
    if (dto.isEmailVerified !== undefined)
      user.isEmailVerified = dto.isEmailVerified;
    if (dto.emailVerifiedAt !== undefined)
      user.emailVerifiedAt = dto.emailVerifiedAt;
    return this.userRepository.save(user);
  }

  async softDelete(id: string): Promise<void> {
    const user = await this.findOne(id);
    await this.userRepository.softRemove(user);
  }

  async restore(id: string): Promise<User> {
    await this.userRepository.restore(id);
    return this.findOne(id);
  }

  async findByEmailWithPassword(email: string): Promise<User | null> {
    return this.userRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.email = :email', { email })
      .getOne();
  }

  async markEmailAsVerified(userId: string): Promise<void> {
    await this.update(userId, {
      isEmailVerified: true,
      emailVerifiedAt: new Date(),
      lastLoginAt: new Date(),
    });
  }
}

import { IsNotEmpty, IsString, IsUUID, Length, Matches } from 'class-validator';

export class VerifyEmailDto {
  @IsUUID()
  @IsNotEmpty()
  userId!: string;

  @IsString()
  @Length(6, 6)
  @Matches(/^\d{6}$/, { message: 'Verification code must be a 6-digit number' })
  code!: string;
}

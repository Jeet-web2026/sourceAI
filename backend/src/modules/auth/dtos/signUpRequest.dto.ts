import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { SignInRequestDto } from './signinRequest.dto';

export class SignUpRequestDto extends SignInRequestDto {
  @ApiProperty({
    example: 'Aarav Sen',
    description: 'Full name of the user',
    maxLength: 100,
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  name!: string;

  @ApiProperty({
    example: 'StrongPass123!',
    description:
      'Minimum 8 characters, with at least one uppercase letter, one lowercase letter, one number and one special character',
    minLength: 8,
  })
  @IsNotEmpty()
  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).+$/, {
    message:
      'Password must contain at least one uppercase letter, one lowercase letter, one number and one special character',
  })
  password!: string;
}

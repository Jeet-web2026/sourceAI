import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';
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
    description: 'Account password (minimum 8 characters)',
    minLength: 8,
  })
  @IsNotEmpty()
  @IsString()
  @MinLength(8)
  password!: string;
}

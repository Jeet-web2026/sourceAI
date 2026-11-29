import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class SignInRequestDto {
  @IsNotEmpty()
  @IsEmail()
  @IsString()
  email!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  @MaxLength(64)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S+$/, {
    message:
      'Password must contain an uppercase letter, a lowercase letter, a number and a special character, with no spaces',
  })
  password!: string;
}

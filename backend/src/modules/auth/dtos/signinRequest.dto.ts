import {
  IsEmail,
  IsNotEmpty,
  IsString
} from 'class-validator';

export class SignInRequestDto {
  @IsNotEmpty()
  @IsEmail()
  @IsString()
  email!: string;
}

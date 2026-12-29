import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class SignInRequestDto {
  @ApiProperty({
    example: 'johndoe@gmail.com',
    description: 'Email id',
  })
  @IsNotEmpty()
  @IsEmail()
  @IsString()
  email!: string;
}

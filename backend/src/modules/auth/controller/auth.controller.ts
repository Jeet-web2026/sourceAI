import { Body, Controller, Get, Post } from '@nestjs/common';
import { SignInRequestDto } from '../dtos/signinRequest.dto';

@Controller({
  path: 'auth',
  version: '1',
})
export class AuthController {
  @Post('/signin')
  public signIn(@Body() signinRequest: SignInRequestDto) {}

  @Post('/signup')
  public signUp() {}

  @Get('/google')
  public signInGoogle() {}
}

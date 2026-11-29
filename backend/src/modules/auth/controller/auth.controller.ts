import { Body, Controller, Get, Post } from '@nestjs/common';
import { SignInRequestDto } from '../dtos/signinRequest.dto';
import { AuthService } from '../services/auth.service';
import { ApiResponseDto } from '../../../common/dto/api-response.dto';
import { SuccessMessage } from '../../../common/enums/responseMessages.enum';

@Controller({
  path: 'auth',
  version: '1',
})
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('/signin')
  public signIn(@Body() signinRequest: SignInRequestDto) {
    return ApiResponseDto.success(
      this.authService.signIn(signinRequest),
      SuccessMessage.SIGNED_IN,
    );
  }

  @Post('/signup')
  public signUp() {}

  @Get('/google')
  public signInGoogle() {}
}

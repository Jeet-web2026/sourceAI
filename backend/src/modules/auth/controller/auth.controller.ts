import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Res,
} from '@nestjs/common';
import { ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';
import { SignInRequestDto } from '../dtos/signinRequest.dto';
import { AuthService } from '../services/auth.service';
import { SuccessMessage } from '../../../common/enums/responseMessages.enum';
import {
  ApiEmptyEnvelopeOkResponse,
  ApiEnvelopeOkResponse,
  ApiStandardErrorResponses,
} from '../helper/auth-swagger.helper';
import { SignUpRequestDto } from '../dtos/signUpRequest.dto';
import { UserSummaryDto } from '../../user/dtos/userSummary.dto';
import { plainToInstance } from 'class-transformer';
import { VerifyEmailDto } from '../dtos/verifyEmail.dto';
import { CookieOptions } from 'express';
import * as express from 'express';

export class SignInResponseDto {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  accessToken!: string;
}

@ApiTags('Auth')
@ApiStandardErrorResponses()
@Controller({
  path: 'auth',
  version: '1',
})
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('/signin')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sign in with credentials' })
  @ApiEnvelopeOkResponse(SignInResponseDto, {
    description: SuccessMessage.SIGNED_IN,
  })
  public signIn(@Body() signinRequest: SignInRequestDto) {
    const signedInuser = this.authService.signIn(signinRequest);
    return plainToInstance(UserSummaryDto, signedInuser, {
      excludeExtraneousValues: true,
    });
  }

  @Post('/signup')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Register a new user account' })
  @ApiEmptyEnvelopeOkResponse({ description: 'Account registration endpoint' })
  public signUp(@Body() signupRequest: SignUpRequestDto) {
    const newUser = this.authService.signUp(signupRequest);
    return plainToInstance(UserSummaryDto, newUser, {
      excludeExtraneousValues: true,
    });
  }

  @Post('/verify-email')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify user email' })
  @ApiEmptyEnvelopeOkResponse({ description: 'Email verification endpoint' })
  public async verifyEmail(
    @Body() verifyEmailDto: VerifyEmailDto,
    @Res({ passthrough: true }) res: express.Response,
  ): Promise<{ accessToken: string; user: UserSummaryDto }> {
    const { accessToken, refreshToken, user } =
      await this.authService.verifyEmail(verifyEmailDto);

    const isProduction = process.env.NODE_ENV === 'production';
    const cookieOptions: CookieOptions = {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'none' : 'lax',
      path: '/api/auth',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    };

    res.cookie('refreshToken', refreshToken, cookieOptions);

    return {
      accessToken,
      user: plainToInstance(UserSummaryDto, user, {
        excludeExtraneousValues: true,
      }),
    };
  }

  @Post('/resend-verification-token')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Resend verification token' })
  @ApiEmptyEnvelopeOkResponse({
    description: 'Resend verification token endpoint',
  })
  public resendVerificationToken(@Body() email: string) {
    return this.authService.resendVerificationToken(email);
  }

  @Get('/google')
  @ApiOperation({ summary: 'Initiate Google OAuth sign-in' })
  @ApiEmptyEnvelopeOkResponse({ description: 'Google OAuth sign-in endpoint' })
  public signInGoogle() {
    return null;
  }
}

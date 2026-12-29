import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiProperty,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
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
import { ApiResponseDto } from '../../../common/dto/api-response.dto';
import { ConfigService } from '@nestjs/config';
import { LogoutResponseDto } from '../dtos/logout-response.dto';
import { AuthGuard } from '@nestjs/passport';
import { GoogleUser } from '../interfaces/googleuser.interface';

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
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) { }

  @Post('/signin')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sign in with credentials' })
  @ApiEnvelopeOkResponse(SignInResponseDto, {
    description: SuccessMessage.SIGNED_IN,
  })
  public async signIn(@Body() signinRequest: SignInRequestDto) {
    const user = plainToInstance(
      UserSummaryDto,
      await this.authService.signIn(signinRequest),
      {
        excludeExtraneousValues: true,
      },
    );
    return ApiResponseDto.success(
      user,
      '6 digits verification code has been sent to your email. Please verify your email to complete the sign-in process.',
      HttpStatus.OK,
    );
  }

  @Post('/signup')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Register a new user account' })
  @ApiEmptyEnvelopeOkResponse({ description: 'Account registration endpoint' })
  public async signUp(@Body() signupRequest: SignUpRequestDto) {
    return ApiResponseDto.success(
      plainToInstance(
        UserSummaryDto,
        await this.authService.signUp(signupRequest),
        {
          excludeExtraneousValues: true,
        },
      ),
      'A 6 digits verification code has been sent to your email. Please verify your email to complete the registration process.',
      HttpStatus.CREATED,
    );
  }

  @Post('/verify-email')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify user email' })
  @ApiEmptyEnvelopeOkResponse({ description: 'Email verification endpoint' })
  public async verifyEmail(
    @Body() verifyEmailDto: VerifyEmailDto,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    const { accessToken, refreshToken, user } =
      await this.authService.verifyEmail(verifyEmailDto);

    res.cookie('refreshToken', refreshToken, {
      ...this.getRefreshCookieOptions(),
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return ApiResponseDto.success(
      {
        accessToken,
        user: plainToInstance(UserSummaryDto, user, {
          excludeExtraneousValues: true,
        }),
      },
      'Email verified successfully',
      HttpStatus.OK,
    );
  }

  @Post('/resend-verification-token')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Resend verification token' })
  @ApiEmptyEnvelopeOkResponse({
    description: 'Resend verification token endpoint',
  })
  public async resendVerificationToken(@Body() body: { email: string }) {
    const summary = plainToInstance(
      UserSummaryDto,
      await this.authService.resendVerificationToken(body.email),
      {
        excludeExtraneousValues: true,
      },
    );

    return ApiResponseDto.success(
      summary,
      'Verification email resent successfully',
      HttpStatus.OK,
    );
  }

  @Post('/refresh-token')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Issue a new access token using the refresh token cookie',
  })
  public async getRefreshToken(
    @Req() req: express.Request,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    const token = req.cookies?.refreshToken as string | undefined;
    if (!token) throw new UnauthorizedException('Refresh token missing');

    const { tokens, user } = await this.authService.refreshTokens(token);
    const isProduction =
      this.configService.get<string>('NODE_ENV') === 'production';
    const cookieOptions: CookieOptions = {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'none' : 'lax',
      path: '/api/v1/auth',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    };

    res.cookie('refreshToken', (await tokens).refreshToken, cookieOptions);

    return ApiResponseDto.success(
      {
        accessToken: (await tokens).accessToken,
        user: plainToInstance(UserSummaryDto, user, {
          excludeExtraneousValues: true,
        }),
      },
      'Token refreshed successfully',
      HttpStatus.OK,
    );
  }

  @Get('/google')
  @UseGuards(AuthGuard('google'))
  @ApiOperation({ summary: 'Initiate Google OAuth sign-in' })
  @ApiEmptyEnvelopeOkResponse({ description: 'Google OAuth sign-in endpoint' })
  public signInWithGoogle() { }

  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  @ApiOperation({
    summary: 'Google OAuth callback',
    description:
      'Called by Google after the user signs in. Sets the refresh token cookie and redirects to the frontend with the access token. Not meant to be called directly or from Swagger UI.',
  })
  @ApiFoundResponse({
    description: 'Sign-in successful; redirects to the frontend callback page',
    headers: {
      Location: {
        description: '{FRONTEND_URI}/auth/callback/?accesstoken={accessToken}',
        schema: { type: 'string' },
      },
      'Set-Cookie': {
        description: 'refreshToken cookie, valid for 7 days',
        schema: { type: 'string' },
      },
    },
  })
  @ApiUnauthorizedResponse({ description: 'Google authentication failed' })
  public async googleCallback(
    @Req() req: express.Request,
    @Res() res: express.Response,
  ) {
    const { accessToken, refreshToken } = await this.authService.googleLogin(
      req.user as GoogleUser,
    );

    res.cookie('refreshToken', refreshToken, {
      ...this.getRefreshCookieOptions(),
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.redirect(
      `${this.configService.getOrThrow<string>('FRONTEND_URI')}/auth/callback/?accesstoken=${accessToken}`,
    );
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiCookieAuth('token')
  @ApiOperation({
    summary: 'Log out the current user',
    description:
      'Clears the httpOnly auth cookies (token and refreshToken). Revoke the refresh token in your store here if you persist it.',
  })
  @ApiOkResponse({ description: 'User logged out', type: LogoutResponseDto })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid session' })
  public logout(
    @Res({ passthrough: true }) res: express.Response,
  ): LogoutResponseDto {
    res.clearCookie('refreshToken', this.getRefreshCookieOptions());

    return ApiResponseDto.success({}, 'Loggedout successfully', HttpStatus.OK);
  }

  private getRefreshCookieOptions(): CookieOptions {
    const isProduction =
      this.configService.get<string>('NODE_ENV') === 'production';

    return {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'none' : 'lax',
      path: '/api/v1/auth',
    };
  }
}

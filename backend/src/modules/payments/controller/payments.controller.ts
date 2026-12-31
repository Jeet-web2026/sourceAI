import {
  BadRequestException,
  Body,
  Controller,
  Headers,
  HttpCode,
  Patch,
  Post,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import type { Request } from 'express';
import { CreateCheckoutDto } from '../dtos/create-checkout.dto';
import { VerifyPaymentDto } from '../dtos/verify-payment.dto';
import { PaymentProvider } from '../gateways/payment-gateway.interface';
import { PaymentsService } from '../services/payments.service';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiCreatedResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ApiStandardErrorResponses } from '../../auth/helper/auth-swagger.helper';
import { CheckoutResponseDto } from '../types/checkoutResponse.dto';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { User } from '../../user/model/user.entity';
import { UpdatePaymentStatusDto } from '../dtos/update-payment-status.dto';

@ApiTags('Payments')
@ApiStandardErrorResponses()
@Controller({
  path: 'payments',
  version: '1',
})
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) { }

  @Post('checkout')
  @UseGuards(AuthGuard(['jwt', 'google']))
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Create a checkout session',
    description:
      'Starts a payment checkout for the authenticated user with the chosen provider and plan.',
  })
  @ApiBody({ type: CreateCheckoutDto })
  @ApiCreatedResponse({
    description: 'Checkout session created',
    type: CheckoutResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Invalid provider or plan code' })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid access token' })
  checkout(@Req() req: Request, @Body() dto: CreateCheckoutDto) {
    return this.payments.createCheckout(
      this.userId(req),
      dto.provider,
      dto.planCode,
    );
  }

  @Post('razorpay/verify')
  @HttpCode(200)
  @UseGuards(AuthGuard(['jwt', 'google']))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Verify a Razorpay payment and activate the plan' })
  @ApiBody({ type: VerifyPaymentDto })
  @ApiBadRequestResponse({ description: 'Payment verification failed' })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid access token' })
  verifyRazorpay(@Req() req: Request, @Body() dto: VerifyPaymentDto) {
    return this.payments.verifyRazorpayPayment(this.userId(req), dto);
  }

  @Post('webhooks/stripe')
  @HttpCode(200)
  stripeWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers('stripe-signature') signature: string,
  ) {
    return this.handle(PaymentProvider.STRIPE, req.rawBody, signature);
  }

  @Post('webhooks/razorpay')
  @HttpCode(200)
  razorpayWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers('x-razorpay-signature') signature: string,
  ) {
    return this.handle(PaymentProvider.RAZORPAY, req.rawBody, signature);
  }

  @Patch('razorpay/status')
  @HttpCode(200)
  @UseGuards(AuthGuard(['jwt', 'google']))
  updateStatus(@CurrentUser() user: User, @Body() dto: UpdatePaymentStatusDto) {
    return this.payments.updateStatus(user.id, dto);
  }

  private userId(req: Request): string {
    const userId = (req as Request & { user?: { id: string } }).user?.id;
    if (!userId) throw new UnauthorizedException();
    return userId;
  }

  private handle(
    provider: PaymentProvider,
    rawBody?: Buffer,
    signature?: string,
  ) {
    if (!rawBody || !signature)
      throw new BadRequestException('Invalid webhook');
    return this.payments.handleWebhook(provider, rawBody, signature);
  }
}

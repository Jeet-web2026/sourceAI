import { Controller, Get, Query, Req, UnauthorizedException, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { ApiBearerAuth, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from "@nestjs/swagger";
import { BillingService } from "../services/billing.service";
import { TransactionListResponseDto } from "../dtos/transactionListResponse.dto";
import { CurrentSubscriptionResponseDto } from "../dtos/currentPlan.dto";
import { TransactionQueryDto } from "../dtos/transactionQuery.dto";
import * as express from "express";

@Controller({ path: 'billing', version: '1' })
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
@ApiTags('Billing')
@ApiUnauthorizedResponse({ description: 'Not logged in' })
export class BillingController {
    constructor(private readonly billing: BillingService) { }

    @Get('subscription')
    @ApiOperation({ summary: 'Current plan and credits' })
    @ApiOkResponse({ type: CurrentSubscriptionResponseDto })
    @ApiNotFoundResponse({ description: 'No subscription found' })
    getSubscription(@Req() req: express.Request) {
        return this.billing.getCurrentPlan(this.userId(req));
    }

    @Get('transactions')
    @ApiOperation({ summary: 'Payment history' })
    @ApiOkResponse({ type: TransactionListResponseDto })
    getTransactions(@Req() req: express.Request, @Query() query: TransactionQueryDto) {
        return this.billing.getTransactions(this.userId(req), query);
    }

    private userId(req: express.Request): string {
        const userId = (req.user as { id?: string } | undefined)?.id;
        if (!userId) throw new UnauthorizedException();
        return userId;
    }
}
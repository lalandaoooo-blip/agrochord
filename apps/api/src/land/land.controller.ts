import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type {
  ApiSuccessResponse,
  LandPlanItem,
  LandSubscriptionItem,
  LandSubscriptionMutationResult,
  MyLandSubscriptionsResponse,
} from '@agrochord/types';
import {
  type ChangeLandPlanInput,
  changeLandPlanInputSchema,
  type CreateLandSubscriptionInput,
  createLandSubscriptionInputSchema,
  type RenewLandSubscriptionInput,
  renewLandSubscriptionInputSchema,
  type UpdateLandSubscriptionInput,
  updateLandSubscriptionInputSchema,
} from '@agrochord/validators';
import type { AuthenticatedUser } from '../auth/auth.types';
import { CurrentUser, Public } from '../auth/decorators/auth.decorators';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { LandService } from './land.service';

@ApiTags('Land')
@Controller('land')
export class LandController {
  public constructor(private readonly landService: LandService) {}

  @Public()
  @Get('plans')
  @ApiOperation({ summary: 'List active farmland plot subscription tiers' })
  @ApiResponse({ status: 200, description: 'Available farmland plans' })
  public async listPlans(): Promise<ApiSuccessResponse<LandPlanItem[]>> {
    const plans = await this.landService.listPlans();
    return {
      success: true,
      data: plans,
      timestamp: new Date().toISOString(),
    };
  }

  @Get('subscriptions/me')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get caller active farmland subscription and subscription history',
  })
  @ApiResponse({ status: 200, description: 'Caller farmland subscriptions' })
  public async getMySubscriptions(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
  ): Promise<ApiSuccessResponse<MyLandSubscriptionsResponse>> {
    const subscriptions = await this.landService.getMySubscriptions(
      authenticatedUser.id,
    );
    return {
      success: true,
      data: subscriptions,
      timestamp: new Date().toISOString(),
    };
  }

  @Post('subscriptions')
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Subscribe to a farmland plan by debiting wallet atomically',
  })
  @ApiResponse({ status: 201, description: 'Farmland subscription created' })
  @ApiResponse({
    status: 409,
    description: 'Insufficient funds or active subscription already exists',
  })
  public async subscribeToPlan(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
    @Body(new ZodValidationPipe(createLandSubscriptionInputSchema))
    payload: CreateLandSubscriptionInput,
  ): Promise<ApiSuccessResponse<LandSubscriptionMutationResult>> {
    const result = await this.landService.subscribeToPlan(
      authenticatedUser.id,
      payload,
    );
    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };
  }

  @Post('subscriptions/me/change-plan')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({
    summary:
      'Upgrade or downgrade active farmland plan with capacity and wallet delta checks',
  })
  @ApiResponse({ status: 200, description: 'Farmland plan updated' })
  @ApiResponse({
    status: 409,
    description: 'Insufficient funds or used capacity exceeds downgrade target',
  })
  public async changePlan(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
    @Body(new ZodValidationPipe(changeLandPlanInputSchema))
    payload: ChangeLandPlanInput,
  ): Promise<ApiSuccessResponse<LandSubscriptionMutationResult>> {
    const result = await this.landService.changePlan(
      authenticatedUser.id,
      payload,
    );
    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };
  }

  @Post('subscriptions/me/renew')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Renew active farmland subscription and extend expiry date',
  })
  @ApiResponse({ status: 200, description: 'Farmland subscription renewed' })
  @ApiResponse({ status: 409, description: 'Insufficient wallet balance' })
  public async renewSubscription(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
    @Body(new ZodValidationPipe(renewLandSubscriptionInputSchema))
    payload: RenewLandSubscriptionInput,
  ): Promise<ApiSuccessResponse<LandSubscriptionMutationResult>> {
    const result = await this.landService.renewSubscription(
      authenticatedUser.id,
      payload,
    );
    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };
  }

  @Patch('subscriptions/me')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Toggle auto-renew setting on active farmland subscription',
  })
  @ApiResponse({ status: 200, description: 'Subscription auto-renew updated' })
  @ApiResponse({ status: 404, description: 'No active subscription found' })
  public async updateSubscription(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
    @Body(new ZodValidationPipe(updateLandSubscriptionInputSchema))
    payload: UpdateLandSubscriptionInput,
  ): Promise<ApiSuccessResponse<LandSubscriptionItem>> {
    const updated = await this.landService.updateSubscription(
      authenticatedUser.id,
      payload,
    );
    return {
      success: true,
      data: updated,
      timestamp: new Date().toISOString(),
    };
  }
}

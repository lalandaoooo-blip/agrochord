import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  type ApiSuccessResponse,
  type CancelListingResult,
  type CreateYieldPayoutResult,
  type FulfillmentMutationResult,
  type FulfillmentOrderItem,
  type HoldingDetail,
  type HoldingItem,
  type HoldingsListResponse,
  type PurchaseHoldingResult,
  type SellHoldingResult,
  UserRole,
  type YieldPayoutItem,
} from '@agrochord/types';
import {
  type CreateYieldPayoutInput,
  createYieldPayoutInputSchema,
  type DeliverHoldingInput,
  deliverHoldingInputSchema,
  type HoldingsListQueryInput,
  holdingsListQuerySchema,
  type ProcessHoldingInput,
  processHoldingInputSchema,
  type PurchaseAssetInput,
  purchaseAssetInputSchema,
  type SellHoldingInput,
  sellHoldingInputSchema,
} from '@agrochord/validators';
import type { AuthenticatedUser } from '../auth/auth.types';
import { CurrentUser, Roles } from '../auth/decorators/auth.decorators';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { HoldingsService } from './holdings.service';

@ApiTags('Holdings')
@ApiBearerAuth()
@Controller('holdings')
export class HoldingsController {
  public constructor(private readonly holdingsService: HoldingsService) {}

  @Post('purchase')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary:
      'Purchase agricultural asset units from the unified market pool (FIFO user orders first, Agrochord backstop second)',
  })
  @ApiResponse({ status: 201, description: 'Holding created and settled' })
  @ApiResponse({ status: 409, description: 'Insufficient funds or capacity' })
  public async purchaseAsset(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
    @Body(new ZodValidationPipe(purchaseAssetInputSchema))
    payload: PurchaseAssetInput,
  ): Promise<ApiSuccessResponse<PurchaseHoldingResult>> {
    const result = await this.holdingsService.purchaseAsset(
      authenticatedUser.id,
      payload,
    );
    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };
  }

  @Get()
  @ApiOperation({
    summary: 'List caller holdings with lifecycle filters and portfolio summary',
  })
  @ApiResponse({ status: 200, description: 'Paginated holdings list' })
  public async listHoldings(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
    @Query(new ZodValidationPipe(holdingsListQuerySchema))
    query: HoldingsListQueryInput,
  ): Promise<ApiSuccessResponse<HoldingsListResponse>> {
    const result = await this.holdingsService.listHoldings(
      authenticatedUser.id,
      query,
    );
    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };
  }

  @Get(':id')
  @ApiOperation({
    summary:
      'Get full holding lifecycle details, listings, matched trades, fulfillment orders, and yields',
  })
  @ApiResponse({ status: 200, description: 'Holding details' })
  @ApiResponse({ status: 404, description: 'Holding not found' })
  public async getHoldingDetail(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
    @Param('id') holdingId: string,
  ): Promise<ApiSuccessResponse<HoldingDetail>> {
    const result = await this.holdingsService.getHoldingDetail(
      authenticatedUser.id,
      holdingId,
    );
    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };
  }

  @Post(':id/sell')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary:
      'List a matured holding into the unified market pool or bulk B2B channel',
  })
  @ApiResponse({ status: 201, description: 'Market listing opened' })
  @ApiResponse({ status: 409, description: 'Holding not matured or invalid state' })
  public async sellHolding(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
    @Param('id') holdingId: string,
    @Body(new ZodValidationPipe(sellHoldingInputSchema))
    payload: SellHoldingInput,
  ): Promise<ApiSuccessResponse<SellHoldingResult>> {
    const result = await this.holdingsService.sellHolding(
      authenticatedUser.id,
      holdingId,
      payload,
    );
    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };
  }

  @Post(':id/listing/cancel')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Cancel the open or partially-filled market listing for a holding and restore remaining units to MATURED',
  })
  @ApiResponse({ status: 200, description: 'Listing cancelled' })
  @ApiResponse({ status: 409, description: 'No active listing found' })
  public async cancelHoldingListing(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
    @Param('id') holdingId: string,
  ): Promise<ApiSuccessResponse<CancelListingResult>> {
    const result = await this.holdingsService.cancelHoldingListing(
      authenticatedUser.id,
      holdingId,
    );
    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };
  }

  @Post(':id/process')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Send a matured holding for commercial processing',
  })
  @ApiResponse({ status: 201, description: 'Processing order created' })
  @ApiResponse({ status: 409, description: 'Invalid state or insufficient funds' })
  public async processHolding(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
    @Param('id') holdingId: string,
    @Body(new ZodValidationPipe(processHoldingInputSchema))
    payload: ProcessHoldingInput,
  ): Promise<ApiSuccessResponse<FulfillmentMutationResult>> {
    const result = await this.holdingsService.processHolding(
      authenticatedUser.id,
      holdingId,
      payload,
    );
    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };
  }

  @Post(':id/deliver')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Schedule physical harvest delivery for a matured holding',
  })
  @ApiResponse({ status: 201, description: 'Delivery order scheduled' })
  @ApiResponse({ status: 409, description: 'Invalid state or insufficient funds' })
  public async deliverHolding(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
    @Param('id') holdingId: string,
    @Body(new ZodValidationPipe(deliverHoldingInputSchema))
    payload: DeliverHoldingInput,
  ): Promise<ApiSuccessResponse<FulfillmentMutationResult>> {
    const result = await this.holdingsService.deliverHolding(
      authenticatedUser.id,
      holdingId,
      payload,
    );
    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };
  }

  @Get(':id/fulfillment')
  @ApiOperation({
    summary: 'Get processing and delivery fulfillment orders for a holding',
  })
  @ApiResponse({ status: 200, description: 'Fulfillment orders list' })
  public async getHoldingFulfillment(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
    @Param('id') holdingId: string,
  ): Promise<ApiSuccessResponse<FulfillmentOrderItem[]>> {
    const result = await this.holdingsService.getHoldingFulfillment(
      authenticatedUser.id,
      holdingId,
    );
    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };
  }

  @Get(':id/yields')
  @ApiOperation({
    summary: 'Get recurring yield payouts credited to a holding',
  })
  @ApiResponse({ status: 200, description: 'Holding yield payouts' })
  public async getHoldingYields(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
    @Param('id') holdingId: string,
  ): Promise<ApiSuccessResponse<YieldPayoutItem[]>> {
    const result = await this.holdingsService.getHoldingYields(
      authenticatedUser.id,
      holdingId,
    );
    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };
  }

  @Roles(UserRole.ADMIN)
  @Post(':id/yields')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Record and credit a recurring yield payout for a holding (Admin)',
  })
  @ApiResponse({ status: 201, description: 'Yield payout credited' })
  public async recordYieldPayout(
    @Param('id') holdingId: string,
    @Body(new ZodValidationPipe(createYieldPayoutInputSchema))
    payload: CreateYieldPayoutInput,
  ): Promise<ApiSuccessResponse<CreateYieldPayoutResult>> {
    const result = await this.holdingsService.recordYieldPayout(
      holdingId,
      payload,
    );
    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };
  }

  @Post(':id/dev/mature')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Force holding maturity in non-production environments for E2E testing',
  })
  @ApiResponse({ status: 200, description: 'Holding transitioned to MATURED' })
  @ApiResponse({ status: 403, description: 'Disabled in production' })
  public async matureHoldingInDev(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
    @Param('id') holdingId: string,
  ): Promise<ApiSuccessResponse<HoldingItem>> {
    const result = await this.holdingsService.matureHoldingInDev(
      authenticatedUser.id,
      holdingId,
    );
    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };
  }
}

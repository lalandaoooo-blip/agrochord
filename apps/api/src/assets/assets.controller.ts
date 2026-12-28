import { Body, Controller, Get, Param, Patch, Query, Req } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  type ApiSuccessResponse,
  type AssetsListResponse,
  type CatalogAssetDetail,
  UserRole,
} from '@agrochord/types';
import {
  type AssetsListQueryInput,
  assetsListQuerySchema,
  type UpdateAssetPriceInput,
  updateAssetPriceInputSchema,
} from '@agrochord/validators';
import type { Request } from 'express';
import { BetterAuthService } from '../auth/better-auth.service';
import { Public, Roles } from '../auth/decorators/auth.decorators';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { AssetsService } from './assets.service';

@ApiTags('Assets')
@Controller('assets')
export class AssetsController {
  public constructor(
    private readonly assetsService: AssetsService,
    private readonly betterAuthService: BetterAuthService,
  ) {}

  @Public()
  @Get()
  @ApiOperation({
    summary: 'List active agricultural market assets with filtering and sorting',
  })
  @ApiResponse({ status: 200, description: 'Paginated market asset catalog' })
  public async listAssets(
    @Query(new ZodValidationPipe(assetsListQuerySchema))
    query: AssetsListQueryInput,
  ): Promise<ApiSuccessResponse<AssetsListResponse>> {
    const result = await this.assetsService.listAssets(query);
    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };
  }

  @Public()
  @Get(':slugOrId')
  @ApiOperation({
    summary:
      'Get detailed market asset breakdown, price audit trail, and optional user land capacity',
  })
  @ApiResponse({ status: 200, description: 'Asset detail payload' })
  @ApiResponse({ status: 404, description: 'Asset not found' })
  public async getAssetDetail(
    @Param('slugOrId') slugOrId: string,
    @Req() request: Request,
  ): Promise<ApiSuccessResponse<CatalogAssetDetail>> {
    let optionalUserId: string | undefined;
    if (request.headers.cookie || request.headers.authorization) {
      const sessionResult = await this.betterAuthService
        .getSession(request.headers)
        .catch(() => null);
      if (sessionResult?.user.isActive) {
        optionalUserId = sessionResult.user.id;
      }
    }

    const detail = await this.assetsService.getAssetDetail(
      slugOrId,
      optionalUserId,
    );
    return {
      success: true,
      data: detail,
      timestamp: new Date().toISOString(),
    };
  }

  @Roles(UserRole.ADMIN, UserRole.FARM_OPS)
  @Patch(':slugOrId/price')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Update asset unit price and append price audit snapshot (Admin)',
  })
  @ApiResponse({ status: 200, description: 'Updated asset detail' })
  @ApiResponse({ status: 403, description: 'Admin role required' })
  @ApiResponse({ status: 404, description: 'Asset not found' })
  public async updateAssetPrice(
    @Param('slugOrId') slugOrId: string,
    @Body(new ZodValidationPipe(updateAssetPriceInputSchema))
    payload: UpdateAssetPriceInput,
  ): Promise<ApiSuccessResponse<CatalogAssetDetail>> {
    const updated = await this.assetsService.updateAssetPrice(slugOrId, payload);
    return {
      success: true,
      data: updated,
      timestamp: new Date().toISOString(),
    };
  }
}

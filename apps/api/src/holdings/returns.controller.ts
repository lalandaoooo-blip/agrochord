import { Controller, Get, Query } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { ApiSuccessResponse, ReturnsListResponse } from '@agrochord/types';
import {
  type ReturnsListQueryInput,
  returnsListQuerySchema,
} from '@agrochord/validators';
import type { AuthenticatedUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/decorators/auth.decorators';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { HoldingsService } from './holdings.service';

@ApiTags('Returns')
@ApiBearerAuth()
@Controller('returns')
export class ReturnsController {
  public constructor(private readonly holdingsService: HoldingsService) {}

  @Get()
  @ApiOperation({
    summary: 'List recurring harvest yield payouts across all caller holdings',
  })
  @ApiResponse({ status: 200, description: 'Paginated yield payouts list' })
  public async listReturns(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
    @Query(new ZodValidationPipe(returnsListQuerySchema))
    query: ReturnsListQueryInput,
  ): Promise<ApiSuccessResponse<ReturnsListResponse>> {
    const result = await this.holdingsService.listReturns(
      authenticatedUser.id,
      query,
    );
    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };
  }
}

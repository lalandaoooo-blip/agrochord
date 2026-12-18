import { Controller, Get } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type {
  ApiSuccessResponse,
  DashboardSummaryResponse,
} from '@agrochord/types';
import type { AuthenticatedUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/decorators/auth.decorators';
import { DashboardService } from './dashboard.service';

@ApiTags('Dashboard')
@ApiBearerAuth()
@Controller('dashboard')
export class DashboardController {
  public constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  @ApiOperation({
    summary:
      'Get live user home dashboard aggregating wallet balance, portfolio value, land plot usage, yields, and recent activity',
  })
  @ApiResponse({ status: 200, description: 'Live home dashboard summary' })
  public async getDashboard(
    @CurrentUser() authenticatedUser: AuthenticatedUser,
  ): Promise<ApiSuccessResponse<DashboardSummaryResponse>> {
    const result = await this.dashboardService.getDashboard(
      authenticatedUser.id,
    );
    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };
  }
}

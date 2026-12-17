import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { ApiSuccessResponse, HealthCheckResponse } from '@agrochord/types';
import { Public } from '../auth/decorators/auth.decorators';
import { HealthService } from './health.service';

@ApiTags('Health')
@Public()
@Controller('health')
export class HealthController {
  public constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({ summary: 'Check API and PostgreSQL readiness' })
  @ApiResponse({ status: 200, description: 'Service health status' })
  public async getHealth(): Promise<ApiSuccessResponse<HealthCheckResponse>> {
    const healthData = await this.healthService.getHealthStatus();

    return {
      success: true,
      data: healthData,
      timestamp: new Date().toISOString(),
    };
  }
}


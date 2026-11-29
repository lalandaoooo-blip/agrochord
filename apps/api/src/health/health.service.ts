import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { HealthCheckResponse } from '@agrochord/types';
import { PrismaService } from '../database/prisma.service';
import type { ValidatedEnv } from '../config/env.validation';

@Injectable()
export class HealthService {
  public constructor(
    private readonly prismaService: PrismaService,
    private readonly configService: ConfigService<ValidatedEnv, true>,
  ) {}

  public async getHealthStatus(): Promise<HealthCheckResponse> {
    const databaseConnected = await this.prismaService.isHealthy();
    const nodeEnv = this.configService.get('NODE_ENV', { infer: true });

    return {
      status: databaseConnected ? 'ok' : 'degraded',
      service: 'agrochord-api',
      version: nodeEnv === 'production' ? '0.0.1' : `0.0.1-${nodeEnv}`,
      timestamp: new Date().toISOString(),
      database: databaseConnected ? 'connected' : 'disconnected',
    };
  }
}


import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);

  public async onModuleInit(): Promise<void> {
    try {
      await this.$connect();
      this.logger.log('Connected to PostgreSQL via Prisma');
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Unknown database connection error';
      // Allow the API to boot in local dev even before PostgreSQL is started
      this.logger.warn(
        `Initial PostgreSQL connection failed; health checks will report degraded until database is reachable (${message})`,
      );
    }
  }

  public async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }

  public async isHealthy(): Promise<boolean> {
    try {
      await this.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }
}


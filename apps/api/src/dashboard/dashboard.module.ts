import { Module } from '@nestjs/common';
import { HoldingsModule } from '../holdings/holdings.module';
import { LandModule } from '../land/land.module';
import { WalletModule } from '../wallet/wallet.module';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';

@Module({
  imports: [WalletModule, LandModule, HoldingsModule],
  controllers: [DashboardController],
  providers: [DashboardService],
  exports: [DashboardService],
})
export class DashboardModule {}

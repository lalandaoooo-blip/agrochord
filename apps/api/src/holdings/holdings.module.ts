import { Module } from '@nestjs/common';
import { AssetsModule } from '../assets/assets.module';
import { WalletModule } from '../wallet/wallet.module';
import { HoldingsController } from './holdings.controller';
import { HoldingsService } from './holdings.service';
import { ReturnsController } from './returns.controller';

@Module({
  imports: [WalletModule, AssetsModule],
  controllers: [HoldingsController, ReturnsController],
  providers: [HoldingsService],
  exports: [HoldingsService],
})
export class HoldingsModule {}

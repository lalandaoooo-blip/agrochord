import { Module } from '@nestjs/common';
import { WalletModule } from '../wallet/wallet.module';
import { LandController } from './land.controller';
import { LandService } from './land.service';

@Module({
  imports: [WalletModule],
  controllers: [LandController],
  providers: [LandService],
  exports: [LandService],
})
export class LandModule {}

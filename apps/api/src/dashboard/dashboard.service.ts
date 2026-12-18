import { Injectable } from '@nestjs/common';
import type {
  DashboardHoldingHighlight,
  DashboardSummaryResponse,
} from '@agrochord/types';
import { HoldingsService } from '../holdings/holdings.service';
import { LandService } from '../land/land.service';
import { WalletService } from '../wallet/wallet.service';

@Injectable()
export class DashboardService {
  public constructor(
    private readonly walletService: WalletService,
    private readonly landService: LandService,
    private readonly holdingsService: HoldingsService,
  ) {}

  public async getDashboard(
    userId: string,
  ): Promise<DashboardSummaryResponse> {
    const [
      walletSummary,
      transactionsPage,
      landSubscriptions,
      holdingsPage,
      returnsPage,
    ] = await Promise.all([
      this.walletService.getWalletSummary(userId),
      this.walletService.listTransactions(userId, { page: 1, limit: 5 }),
      this.landService.getMySubscriptions(userId),
      this.holdingsService.listHoldings(userId, { page: 1, limit: 6 }),
      this.holdingsService.listReturns(userId, { page: 1, limit: 5 }),
    ]);

    const recentHoldings: DashboardHoldingHighlight[] = holdingsPage.items.map(
      (holding) => ({
        holdingId: holding.id,
        assetId: holding.assetId,
        assetName: holding.asset.name,
        assetCategory: holding.asset.category,
        quantity: holding.quantity,
        remainingQuantity: holding.remainingQuantity,
        currentValueKobo: holding.currentValueKobo,
        status: holding.status,
        maturityProgressPercent: holding.maturityProgressPercent,
        estimatedMaturityAt: holding.estimatedMaturityAt,
      }),
    );

    const unrealizedGainKobo =
      holdingsPage.summary.totalPortfolioValueKobo -
      holdingsPage.summary.totalPrincipalKobo;

    return {
      walletAvailableBalanceKobo: walletSummary.availableBalanceKobo,
      walletLockedBalanceKobo: walletSummary.lockedBalanceKobo,
      portfolioValueKobo: holdingsPage.summary.totalPortfolioValueKobo,
      totalPrincipalKobo: holdingsPage.summary.totalPrincipalKobo,
      totalYieldEarnedKobo: returnsPage.summary.totalYieldEarnedKobo,
      unrealizedGainKobo,
      activeHoldingsCount: holdingsPage.summary.activeGrowingCount,
      maturedHoldingsCount: holdingsPage.summary.maturedCount,
      listedHoldingsCount: holdingsPage.summary.listedCount,
      activeLandSubscription: landSubscriptions.activeSubscription,
      recentHoldings,
      recentTransactions: transactionsPage.items,
      recentYieldPayouts: returnsPage.items,
    };
  }
}

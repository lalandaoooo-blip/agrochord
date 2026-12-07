import type {
  ActiveLandPlotSummary,
  HarvestPayoutEntry,
  PortfolioHolding,
  PortfolioSnapshot,
  PortfolioTimeframe,
} from '@agrochord/types';

export const MOCK_UNREAD_NOTIFICATIONS_COUNT = 2;

export const MOCK_PORTFOLIO_SNAPSHOTS: Record<
  PortfolioTimeframe,
  PortfolioSnapshot
> = {
  '7D': {
    totalValueKobo: 125_000_000,
    changePercent: 3.8,
    changeAmountKobo: 4_575_000,
    sparklinePoints: [18, 24, 21, 30, 34, 33, 44],
  },
  '30D': {
    totalValueKobo: 125_000_000,
    changePercent: 12.5,
    changeAmountKobo: 13_850_000,
    sparklinePoints: [12, 26, 20, 35, 31, 46, 54],
  },
  '90D': {
    totalValueKobo: 125_000_000,
    changePercent: 21.4,
    changeAmountKobo: 22_030_000,
    sparklinePoints: [10, 16, 22, 19, 34, 42, 56],
  },
  '1Y': {
    totalValueKobo: 125_000_000,
    changePercent: 38.2,
    changeAmountKobo: 34_550_000,
    sparklinePoints: [8, 14, 18, 28, 32, 45, 60],
  },
};

export const MOCK_ACTIVE_LAND_PLOT: ActiveLandPlotSummary = {
  planId: 'land-standard',
  planName: 'Standard Plot',
  areaSqm: 400,
  totalLandUnits: 10,
  usedLandUnits: 6,
  renewalDateLabel: 'Dec 28, 2026',
  graceDays: 60,
  cropsOnPlot: [
    {
      holdingId: 'holding-maize-crop',
      cropName: 'Maize',
      landUnits: 6,
    },
  ],
};

export const MOCK_HARVEST_PAYOUTS: readonly HarvestPayoutEntry[] = [
  {
    id: 'payout-palm-2026',
    plantationName: 'Palm Tree',
    yearLabel: '2026',
    harvestWeightKg: 1240,
    payoutKobo: 1_820_000,
  },
  {
    id: 'payout-cashew-2026',
    plantationName: 'Cashew',
    yearLabel: '2026',
    harvestWeightKg: 310,
    payoutKobo: 940_000,
  },
];

export const MOCK_WEEKLY_EGGS: readonly { week: string; count: number }[] = [
  { week: 'W42', count: 2510 },
  { week: 'W43', count: 2630 },
  { week: 'W44', count: 2580 },
  { week: 'W45', count: 2690 },
  { week: 'W46', count: 2710 },
  { week: 'W47', count: 2675 },
  { week: 'W48', count: 2720 },
  { week: 'W49', count: 2740 },
];

export const MOCK_PORTFOLIO_HOLDINGS: readonly PortfolioHolding[] = [
  {
    id: 'holding-cattle-2',
    assetId: 'cattle',
    title: 'Cattle Investment',
    categoryLabel: 'Livestock',
    subtitle: '2 Cattle',
    imageKey: 'holding-cattle-herd',
    status: 'Growing',
    currentValueKobo: 36_000_000,
    originalPurchaseKobo: 33_240_000,
    unitPriceNote: '≈ ₦180,000 each',
    changePercent: 8.3,
    changeAmountKobo: 2_760_000,
    maturityProgress: 0.52,
    maturityLabel: 'Expected in 6 months',
    metrics: [
      { label: 'Quantity', value: '2' },
      { label: 'Unit Price', value: '₦180,000' },
      { label: 'Total Value', value: '₦360,000' },
    ],
    purchaseDateLabel: 'Apr 15, 2026',
    expectedMaturityDateLabel: 'Jan 15, 2027',
    riskLevel: 'Low',
    careNotice:
      "Your cattle are well taken care of at our certified farms. You'll be notified when they're ready for sale.",
    performanceByTimeframe: {
      '1M': {
        changePercent: 8.3,
        changeAmountKobo: 2_760_000,
        points: [18, 23, 21, 29, 27, 34, 38, 37, 45, 48, 47],
      },
      '3M': {
        changePercent: 12.6,
        changeAmountKobo: 4_030_000,
        points: [14, 17, 22, 20, 26, 31, 29, 36, 40, 44, 49],
      },
      '6M': {
        changePercent: 16.4,
        changeAmountKobo: 5_070_000,
        points: [10, 15, 19, 18, 25, 28, 34, 39, 43, 48, 52],
      },
      '1Y': {
        changePercent: 22.1,
        changeAmountKobo: 6_515_000,
        points: [8, 12, 16, 21, 24, 30, 35, 38, 45, 51, 58],
      },
      All: {
        changePercent: 26.8,
        changeAmountKobo: 7_610_000,
        points: [6, 11, 14, 19, 25, 29, 36, 42, 47, 54, 62],
      },
    },
  },
  {
    id: 'holding-layer-hens',
    assetId: 'layer-hens',
    title: 'Layer Hens',
    categoryLabel: 'Poultry',
    subtitle: '450 hens · Week 49 of 72',
    imageKey: 'asset-layer-hens',
    status: 'Growing',
    currentValueKobo: 32_400_000,
    originalPurchaseKobo: 30_500_000,
    changePercent: 6.2,
    changeAmountKobo: 1_900_000,
    maturityProgress: 0.68,
    maturityLabel: 'Week 49 of 72 · Recurring eggs',
    eggBalance: 1240,
    layingRatePercent: 87,
    flockWeekCurrent: 49,
    flockWeekTotal: 72,
    metrics: [
      { label: 'Flock', value: '450 hens' },
      { label: 'Egg Balance', value: '1,240' },
      { label: 'Laying Rate', value: '87%' },
    ],
    purchaseDateLabel: 'Jan 10, 2026',
    expectedMaturityDateLabel: 'May 2027',
    riskLevel: 'Low',
    careNotice:
      'Your hens are protected. If a hen is lost mid-cycle, you receive a replacement hen or a prorated refund for the weeks left.',
    performanceByTimeframe: {
      '1M': {
        changePercent: 6.2,
        changeAmountKobo: 1_900_000,
        points: [22, 24, 25, 28, 29, 31, 33, 35, 37, 39, 42],
      },
      '3M': {
        changePercent: 9.8,
        changeAmountKobo: 2_500_000,
        points: [18, 20, 23, 26, 28, 30, 33, 36, 39, 41, 45],
      },
      '6M': {
        changePercent: 14.5,
        changeAmountKobo: 3_545_000,
        points: [12, 16, 20, 23, 27, 31, 34, 38, 41, 46, 50],
      },
      '1Y': {
        changePercent: 19.2,
        changeAmountKobo: 4_510_000,
        points: [10, 14, 18, 22, 27, 30, 35, 39, 44, 49, 54],
      },
      All: {
        changePercent: 21.6,
        changeAmountKobo: 4_975_000,
        points: [8, 13, 17, 22, 26, 31, 36, 40, 45, 51, 56],
      },
    },
  },
  {
    id: 'holding-maize-crop',
    assetId: 'maize',
    title: 'Maize Crop',
    categoryLabel: 'Crops',
    subtitle: '6 LU · ready to sell',
    imageKey: 'asset-maize',
    status: 'Ready',
    currentValueKobo: 27_500_000,
    originalPurchaseKobo: 25_000_000,
    landUnitsUsed: 6,
    changePercent: 10.0,
    changeAmountKobo: 2_500_000,
    maturityProgress: 1,
    maturityLabel: 'Ready to sell, process or deliver',
    metrics: [
      { label: 'Land Used', value: '6 LU' },
      { label: 'Invested', value: '₦250,000' },
      { label: 'Total Value', value: '₦275,000' },
    ],
    purchaseDateLabel: 'Jun 02, 2026',
    expectedMaturityDateLabel: 'Ready Now',
    riskLevel: 'Low',
    careNotice:
      'Your maize crop is harvested and ready. Sell immediately, match with bulk B2B buyers, process into flour/feed, or request delivery.',
    performanceByTimeframe: {
      '1M': {
        changePercent: 10.0,
        changeAmountKobo: 2_500_000,
        points: [16, 19, 22, 20, 27, 30, 33, 38, 42, 46, 50],
      },
      '3M': {
        changePercent: 14.2,
        changeAmountKobo: 3_420_000,
        points: [12, 16, 18, 24, 27, 32, 35, 39, 44, 48, 53],
      },
      '6M': {
        changePercent: 18.5,
        changeAmountKobo: 4_290_000,
        points: [10, 14, 19, 23, 28, 31, 36, 41, 45, 50, 56],
      },
      '1Y': {
        changePercent: 24.0,
        changeAmountKobo: 5_320_000,
        points: [8, 12, 17, 21, 26, 30, 34, 40, 46, 52, 59],
      },
      All: {
        changePercent: 27.4,
        changeAmountKobo: 5_910_000,
        points: [7, 11, 16, 20, 25, 29, 35, 42, 48, 55, 62],
      },
    },
  },
  {
    id: 'holding-palm-plantation',
    assetId: 'palm-tree',
    title: 'Palm Tree Plantation',
    categoryLabel: 'Plantations',
    subtitle: '2 Units · 10 Mature Trees',
    imageKey: 'asset-farmland',
    status: 'Growing',
    currentValueKobo: 39_312_000,
    originalPurchaseKobo: 36_000_000,
    totalPayoutsKobo: 2_760_000,
    nextHarvestLabel: 'Mar 2027',
    leaseExpiresLabel: 'Nov 2028',
    changePercent: 9.2,
    changeAmountKobo: 3_312_000,
    maturityProgress: 0.45,
    maturityLabel: 'Next harvest Mar 2027 · Expires Nov 2028',
    metrics: [
      { label: 'Trees', value: '10' },
      { label: 'Paid Out', value: '₦27,600' },
      { label: 'Expires', value: 'Nov 2028' },
    ],
    purchaseDateLabel: 'Nov 15, 2025',
    expectedMaturityDateLabel: 'Nov 15, 2028',
    riskLevel: 'Low',
    careNotice:
      'Every harvest from your 10 leased mature palm trees belongs to you until lease expiry in Nov 2028.',
    performanceByTimeframe: {
      '1M': {
        changePercent: 9.2,
        changeAmountKobo: 3_312_000,
        points: [18, 20, 22, 23, 25, 27, 29, 31, 32, 34, 36],
      },
      '3M': {
        changePercent: 14.0,
        changeAmountKobo: 4_820_000,
        points: [15, 18, 20, 23, 25, 28, 30, 32, 35, 37, 39],
      },
      '6M': {
        changePercent: 18.6,
        changeAmountKobo: 6_160_000,
        points: [12, 15, 18, 21, 24, 27, 30, 33, 36, 38, 41],
      },
      '1Y': {
        changePercent: 24.1,
        changeAmountKobo: 7_630_000,
        points: [10, 14, 17, 21, 24, 28, 32, 35, 38, 41, 44],
      },
      All: {
        changePercent: 33.0,
        changeAmountKobo: 9_750_000,
        points: [8, 12, 16, 20, 25, 29, 33, 37, 41, 44, 48],
      },
    },
  },
  {
    id: 'holding-catfish-pond',
    assetId: 'catfish',
    title: 'Catfish Aquaculture',
    categoryLabel: 'Livestock',
    subtitle: '500 Juveniles',
    imageKey: 'asset-fish-farming',
    status: 'Minor Delay',
    currentValueKobo: 33_500_000,
    originalPurchaseKobo: 30_000_000,
    unitPriceNote: '≈ ₦670 each',
    changePercent: 11.7,
    changeAmountKobo: 3_500_000,
    maturityProgress: 0.78,
    maturityLabel: 'Maturity moved +14 days (Jan 26)',
    delayNotice:
      'Estimated maturity moved by 14 days due to water-quality rebalancing in Ogun Pond B.',
    metrics: [
      { label: 'Quantity', value: '500' },
      { label: 'Unit Price', value: '₦670' },
      { label: 'Total Value', value: '₦335,000' },
    ],
    purchaseDateLabel: 'May 20, 2026',
    expectedMaturityDateLabel: 'Jan 26, 2027',
    riskLevel: 'Medium',
    careNotice:
      'Your fish pond water quality and feed schedule are monitored daily by our certified aquaculture specialists.',
    performanceByTimeframe: {
      '1M': {
        changePercent: 11.7,
        changeAmountKobo: 3_500_000,
        points: [15, 19, 22, 24, 28, 32, 35, 39, 42, 47, 51],
      },
      '3M': {
        changePercent: 15.4,
        changeAmountKobo: 4_470_000,
        points: [12, 16, 20, 24, 27, 31, 36, 40, 45, 49, 54],
      },
      '6M': {
        changePercent: 20.2,
        changeAmountKobo: 5_630_000,
        points: [9, 14, 18, 22, 26, 32, 37, 42, 47, 52, 58],
      },
      '1Y': {
        changePercent: 25.8,
        changeAmountKobo: 6_870_000,
        points: [7, 11, 16, 21, 27, 33, 38, 43, 49, 55, 61],
      },
      All: {
        changePercent: 29.1,
        changeAmountKobo: 7_550_000,
        points: [5, 10, 15, 20, 26, 32, 39, 45, 51, 57, 64],
      },
    },
  },
  {
    id: 'holding-broiler-loss',
    assetId: 'broiler',
    title: 'Broiler Batch',
    categoryLabel: 'Poultry',
    subtitle: '10 Birds · House 2',
    imageKey: 'asset-layer-hens',
    status: 'Loss Event',
    currentValueKobo: 18_000_000,
    originalPurchaseKobo: 18_000_000,
    changePercent: 0,
    changeAmountKobo: 0,
    maturityProgress: 1,
    maturityLabel: 'Refund due within 7 business days',
    refundDueLabel:
      'Capital protection activated — ₦180,000 refund arriving in your wallet within 7 business days.',
    metrics: [
      { label: 'Quantity', value: '10' },
      { label: 'Protected', value: '₦180,000' },
      { label: 'SLA', value: '7 Days' },
    ],
    purchaseDateLabel: 'Oct 12, 2026',
    expectedMaturityDateLabel: 'Refund Pending',
    riskLevel: 'Low',
    careNotice:
      'Your original purchase capital is covered by Agrochord insurance and our reserve fund. Funds arrive within 7 business days.',
    performanceByTimeframe: {
      '1M': {
        changePercent: 0,
        changeAmountKobo: 0,
        points: [18, 18, 18, 18, 18, 18],
      },
      '3M': {
        changePercent: 0,
        changeAmountKobo: 0,
        points: [18, 18, 18, 18, 18, 18],
      },
      '6M': {
        changePercent: 0,
        changeAmountKobo: 0,
        points: [18, 18, 18, 18, 18, 18],
      },
      '1Y': {
        changePercent: 0,
        changeAmountKobo: 0,
        points: [18, 18, 18, 18, 18, 18],
      },
      All: {
        changePercent: 0,
        changeAmountKobo: 0,
        points: [18, 18, 18, 18, 18, 18],
      },
    },
  },
];

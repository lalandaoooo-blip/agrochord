import type {
  AssetChartTimeframe,
  AssetDetailData,
  AssetDetailTab,
  AssetTimeframeSeries,
  MarketAssetRow,
  PriceAlertDirection,
  PriceSourceWeight,
} from '@agrochord/types';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { MARKET_CATALOG_ASSETS } from '@/data/market-catalog';
import { AGROCHORD_QUERY_KEYS } from '@/hooks/use-live-queries';
import { agrochordApiClient } from '@/services/api-client';
import { mapCatalogAssetDetailToUi } from '@/utils/api-mappers';

export const ASSET_CHART_TIMEFRAMES: readonly AssetChartTimeframe[] = [
  '1D',
  '1W',
  '1M',
  '3M',
  '1Y',
  'All',
];

const STANDARD_PRICE_COMPOSITION: readonly PriceSourceWeight[] = [
  { id: 'afex', label: 'AFEX', percentage: 40, tone: 'forest' },
  { id: 'ncx', label: 'NCX', percentage: 25, tone: 'success' },
  { id: 'sales', label: 'Agrochord Sales', percentage: 25, tone: 'accent' },
  { id: 'analyst', label: 'Analyst Desk', percentage: 10, tone: 'muted' },
];

const ASSET_DETAIL_CATALOG: Record<string, AssetDetailData> = {
  cattle: {
    id: 'cattle',
    symbol: 'CATL',
    name: 'Premium Cattle',
    tagline: 'High-yield beef & dairy cattle investment',
    category: 'Livestock',
    subcategory: 'Farm Livestock',
    imageKey: 'holding-cattle-herd',
    riskLevel: 'Low Risk',
    unitPriceKobo: 12_000_000,
    cycleValue: '5–6 Months',
    cycleLabel: 'Cycle',
    returnValue: '18–24%',
    returnLabel: 'Est. Return',
    locationValue: 'Oyo State',
    locationLabel: 'Location',
    priceUpdatedDate: 'Nov 30, 2026',
    priceUpdatedTime: '9:41 AM',
    priceUpdateBadge: 'Real-Time',
    priceComposition: STANDARD_PRICE_COMPOSITION,
    seriesByTimeframe: {
      '1D': {
        changePercent: 1.4,
        changeAmountKobo: 165_000,
        highKobo: 12_150_000,
        lowKobo: 11_820_000,
        points: [118, 119, 118.5, 119.4, 120.2, 119.8, 120],
      },
      '1W': {
        changePercent: 4.8,
        changeAmountKobo: 550_000,
        highKobo: 12_200_000,
        lowKobo: 11_450_000,
        points: [114.5, 115.8, 116.2, 117.9, 118.4, 119.3, 120],
      },
      '1M': {
        changePercent: 8.4,
        changeAmountKobo: 930_000,
        highKobo: 12_200_000,
        lowKobo: 10_950_000,
        points: [109, 112, 110.5, 114, 113.2, 117, 116, 119.2, 120],
      },
      '3M': {
        changePercent: 14.2,
        changeAmountKobo: 1_490_000,
        highKobo: 12_200_000,
        lowKobo: 10_400_000,
        points: [104, 106, 108, 111, 110, 115, 117, 118.5, 120],
      },
      '1Y': {
        changePercent: 22.8,
        changeAmountKobo: 2_230_000,
        highKobo: 12_200_000,
        lowKobo: 9_650_000,
        points: [96, 100, 103, 107, 109, 113, 116, 120],
      },
      All: {
        changePercent: 31.5,
        changeAmountKobo: 2_875_000,
        highKobo: 12_200_000,
        lowKobo: 9_100_000,
        points: [91, 95, 99, 104, 108, 112, 117, 120],
      },
    },
    auditTrail: [
      {
        id: 'catl-1',
        timestampLabel: 'Today · 9:41 AM',
        previousPriceKobo: 11_620_000,
        updatedPriceKobo: 12_000_000,
        reason: 'AFEX wholesale beef index rose on seasonal demand',
      },
      {
        id: 'catl-2',
        timestampLabel: 'Nov 28 · 2:00 PM',
        previousPriceKobo: 11_380_000,
        updatedPriceKobo: 11_620_000,
        reason: 'Internal Agrochord lot sales averaged higher',
      },
      {
        id: 'catl-3',
        timestampLabel: 'Nov 25 · 10:00 AM',
        previousPriceKobo: 11_070_000,
        updatedPriceKobo: 11_380_000,
        reason: 'NCX feed-to-weight benchmark updated',
      },
    ],
    ctaLabel: 'Invest Now',
  },
  'layer-hens': {
    id: 'layer-hens',
    symbol: 'LHEN',
    name: 'Layer Hens',
    tagline: 'Point-of-lay poultry with recurring egg yields',
    category: 'Livestock',
    subcategory: 'Poultry',
    imageKey: 'asset-layer-hens',
    riskLevel: 'Low Risk',
    unitPriceKobo: 1_250_000,
    cycleValue: '72 Weeks',
    cycleLabel: 'Cycle',
    returnValue: 'Weekly Eggs',
    returnLabel: 'Yield Type',
    locationValue: 'Enugu Farm A',
    locationLabel: 'Location',
    priceUpdatedDate: 'Nov 30, 2026',
    priceUpdatedTime: '9:41 AM',
    priceUpdateBadge: 'Real-Time',
    priceComposition: STANDARD_PRICE_COMPOSITION,
    seriesByTimeframe: {
      '1D': {
        changePercent: 0.8,
        changeAmountKobo: 10_000,
        highKobo: 1_260_000,
        lowKobo: 1_235_000,
        points: [12.3, 12.4, 12.38, 12.45, 12.5],
      },
      '1W': {
        changePercent: 2.1,
        changeAmountKobo: 26_000,
        highKobo: 1_265_000,
        lowKobo: 1_215_000,
        points: [12.1, 12.2, 12.25, 12.35, 12.42, 12.5],
      },
      '1M': {
        changePercent: 6.1,
        changeAmountKobo: 72_000,
        highKobo: 1_265_000,
        lowKobo: 1_160_000,
        points: [11.6, 11.8, 11.75, 12.0, 12.1, 12.35, 12.5],
      },
      '3M': {
        changePercent: 11.4,
        changeAmountKobo: 128_000,
        highKobo: 1_265_000,
        lowKobo: 1_110_000,
        points: [11.1, 11.3, 11.6, 11.8, 12.1, 12.3, 12.5],
      },
      '1Y': {
        changePercent: 18.9,
        changeAmountKobo: 198_000,
        highKobo: 1_265_000,
        lowKobo: 1_040_000,
        points: [10.4, 10.8, 11.2, 11.5, 11.9, 12.2, 12.5],
      },
      All: {
        changePercent: 24.5,
        changeAmountKobo: 246_000,
        highKobo: 1_265_000,
        lowKobo: 1_000_000,
        points: [10.0, 10.5, 11.0, 11.4, 11.8, 12.2, 12.5],
      },
    },
    auditTrail: [
      {
        id: 'lhen-1',
        timestampLabel: 'Today · 9:41 AM',
        previousPriceKobo: 1_224_000,
        updatedPriceKobo: 1_250_000,
        reason: 'Laying rate averaged 87% across Enugu layer houses',
      },
      {
        id: 'lhen-2',
        timestampLabel: 'Nov 27 · 4:00 PM',
        previousPriceKobo: 1_178_000,
        updatedPriceKobo: 1_224_000,
        reason: 'Egg crate wholesale demand increased on AFEX',
      },
    ],
    ctaLabel: 'Invest Now',
  },
  maize: {
    id: 'maize',
    symbol: 'MAIZE',
    name: 'Maize',
    tagline: 'Cultivated hybrid yellow maize on managed plots',
    category: 'Crops',
    subcategory: 'Grains & Legumes',
    imageKey: 'asset-maize',
    riskLevel: 'Low Risk',
    unitPriceKobo: 8_500_000,
    cycleValue: '6 Months',
    cycleLabel: 'Cycle',
    returnValue: '1 LU / unit',
    returnLabel: 'Land Need',
    locationValue: 'Kaduna Belt',
    locationLabel: 'Location',
    requiredLandUnits: 1,
    userFreeLandUnits: 4,
    userTotalLandUnits: 10,
    priceUpdatedDate: 'Nov 30, 2026',
    priceUpdatedTime: '9:41 AM',
    priceUpdateBadge: 'Real-Time',
    priceComposition: STANDARD_PRICE_COMPOSITION,
    seriesByTimeframe: {
      '1D': {
        changePercent: 1.1,
        changeAmountKobo: 92_000,
        highKobo: 8_560_000,
        lowKobo: 8_390_000,
        points: [83.9, 84.2, 84.1, 84.7, 85.0],
      },
      '1W': {
        changePercent: 3.5,
        changeAmountKobo: 287_000,
        highKobo: 8_560_000,
        lowKobo: 8_200_000,
        points: [82.0, 82.6, 83.1, 83.8, 84.4, 85.0],
      },
      '1M': {
        changePercent: 5.7,
        changeAmountKobo: 458_000,
        highKobo: 8_560_000,
        lowKobo: 7_980_000,
        points: [79.8, 80.5, 81.2, 82.0, 82.9, 84.1, 85.0],
      },
      '3M': {
        changePercent: 10.6,
        changeAmountKobo: 814_000,
        highKobo: 8_560_000,
        lowKobo: 7_680_000,
        points: [76.8, 78.0, 79.4, 81.0, 82.6, 83.8, 85.0],
      },
      '1Y': {
        changePercent: 19.4,
        changeAmountKobo: 1_380_000,
        highKobo: 8_560_000,
        lowKobo: 7_100_000,
        points: [71.0, 73.5, 76.0, 78.2, 81.0, 83.2, 85.0],
      },
      All: {
        changePercent: 26.2,
        changeAmountKobo: 1_765_000,
        highKobo: 8_560_000,
        lowKobo: 6_730_000,
        points: [67.3, 70.5, 74.0, 77.6, 80.4, 82.9, 85.0],
      },
    },
    auditTrail: [
      {
        id: 'maize-1',
        timestampLabel: 'Today · 9:41 AM',
        previousPriceKobo: 8_213_000,
        updatedPriceKobo: 8_500_000,
        reason: 'NCX grain spot benchmark rose 3.5% this week',
      },
      {
        id: 'maize-2',
        timestampLabel: 'Nov 26 · 12:00 PM',
        previousPriceKobo: 8_042_000,
        updatedPriceKobo: 8_213_000,
        reason: 'B2B maize flour demand pushed internal sales higher',
      },
    ],
    ctaLabel: 'Invest Now',
  },
  'fish-farming': {
    id: 'fish-farming',
    symbol: 'FISH',
    name: 'Fish Farming',
    tagline: 'Managed catfish & tilapia aquaculture batch',
    category: 'Livestock',
    subcategory: 'Aquaculture',
    imageKey: 'asset-fish-farming',
    riskLevel: 'Medium Risk',
    unitPriceKobo: 7_500_000,
    cycleValue: '5 Months',
    cycleLabel: 'Cycle',
    returnValue: '15–20%',
    returnLabel: 'Est. Return',
    locationValue: 'Ogun Pond B',
    locationLabel: 'Location',
    priceUpdatedDate: 'Nov 30, 2026',
    priceUpdatedTime: '9:41 AM',
    priceUpdateBadge: 'Real-Time',
    priceComposition: STANDARD_PRICE_COMPOSITION,
    seriesByTimeframe: {
      '1D': {
        changePercent: 0.9,
        changeAmountKobo: 67_000,
        highKobo: 7_540_000,
        lowKobo: 7_420_000,
        points: [74.2, 74.5, 74.4, 74.8, 75.0],
      },
      '1W': {
        changePercent: 2.6,
        changeAmountKobo: 190_000,
        highKobo: 7_540_000,
        lowKobo: 7_300_000,
        points: [73.0, 73.4, 73.9, 74.3, 74.7, 75.0],
      },
      '1M': {
        changePercent: 4.9,
        changeAmountKobo: 350_000,
        highKobo: 7_540_000,
        lowKobo: 7_140_000,
        points: [71.4, 72.1, 71.9, 73.0, 73.6, 74.4, 75.0],
      },
      '3M': {
        changePercent: 9.8,
        changeAmountKobo: 670_000,
        highKobo: 7_540_000,
        lowKobo: 6_830_000,
        points: [68.3, 69.5, 70.8, 71.9, 73.0, 74.1, 75.0],
      },
      '1Y': {
        changePercent: 16.5,
        changeAmountKobo: 1_060_000,
        highKobo: 7_540_000,
        lowKobo: 6_440_000,
        points: [64.4, 66.0, 68.1, 70.2, 72.0, 73.8, 75.0],
      },
      All: {
        changePercent: 21.0,
        changeAmountKobo: 1_300_000,
        highKobo: 7_540_000,
        lowKobo: 6_200_000,
        points: [62.0, 64.5, 67.0, 69.5, 71.5, 73.5, 75.0],
      },
    },
    auditTrail: [
      {
        id: 'fish-1',
        timestampLabel: 'Today · 9:41 AM',
        previousPriceKobo: 7_310_000,
        updatedPriceKobo: 7_500_000,
        reason: 'Aquaculture batch weight milestone logged in Ogun Pond B',
      },
    ],
    ctaLabel: 'Invest Now',
  },
  'land-starter': {
    id: 'land-starter',
    symbol: 'LAND-S',
    name: 'Starter Plot',
    tagline: 'Entry farmland subscription for small crop portfolios',
    category: 'Land',
    subcategory: 'Farmland Plots',
    imageKey: 'asset-farmland',
    riskLevel: 'Low Risk',
    unitPriceKobo: 500_000,
    priceSuffix: '/mo',
    cycleValue: '200 sqm',
    cycleLabel: 'Plot Size',
    returnValue: '5 LU',
    returnLabel: 'Capacity',
    locationValue: '60 Days',
    locationLabel: 'Grace Period',
    landAreaSqm: 200,
    landCapacityUnits: 5,
    plantableExamples: ['Up to 5 Maize units', 'Mix crops on free LU'],
    priceUpdatedDate: 'Nov 30, 2026',
    priceUpdatedTime: '9:41 AM',
    priceUpdateBadge: 'Fixed Plan',
    priceComposition: STANDARD_PRICE_COMPOSITION,
    seriesByTimeframe: {
      '1D': {
        changePercent: 0,
        changeAmountKobo: 0,
        highKobo: 500_000,
        lowKobo: 500_000,
        points: [5, 5, 5, 5, 5],
      },
      '1W': {
        changePercent: 0,
        changeAmountKobo: 0,
        highKobo: 500_000,
        lowKobo: 500_000,
        points: [5, 5, 5, 5, 5],
      },
      '1M': {
        changePercent: 0,
        changeAmountKobo: 0,
        highKobo: 500_000,
        lowKobo: 500_000,
        points: [5, 5, 5, 5, 5],
      },
      '3M': {
        changePercent: 0,
        changeAmountKobo: 0,
        highKobo: 500_000,
        lowKobo: 500_000,
        points: [5, 5, 5, 5, 5],
      },
      '1Y': {
        changePercent: 0,
        changeAmountKobo: 0,
        highKobo: 500_000,
        lowKobo: 500_000,
        points: [5, 5, 5, 5, 5],
      },
      All: {
        changePercent: 0,
        changeAmountKobo: 0,
        highKobo: 500_000,
        lowKobo: 500_000,
        points: [5, 5, 5, 5, 5],
      },
    },
    auditTrail: [
      {
        id: 'land-s-1',
        timestampLabel: 'Nov 1 · 8:00 AM',
        previousPriceKobo: 500_000,
        updatedPriceKobo: 500_000,
        reason: 'Monthly subscription rate unchanged for Q4 2026',
      },
    ],
    ctaLabel: 'Subscribe Now',
  },
  'land-standard': {
    id: 'land-standard',
    symbol: 'LAND-M',
    name: 'Standard Plot',
    tagline: 'Most popular farmland subscription for multi-crop mixing',
    category: 'Land',
    subcategory: 'Farmland Plots',
    imageKey: 'asset-farmland',
    riskLevel: 'Low Risk',
    unitPriceKobo: 900_000,
    priceSuffix: '/mo',
    cycleValue: '400 sqm',
    cycleLabel: 'Plot Size',
    returnValue: '10 LU',
    returnLabel: 'Capacity',
    locationValue: '60 Days',
    locationLabel: 'Grace Period',
    landAreaSqm: 400,
    landCapacityUnits: 10,
    plantableExamples: [
      'Up to 10 Maize units',
      'Mix Maize, Cassava & Seasonal Crops',
    ],
    priceUpdatedDate: 'Nov 30, 2026',
    priceUpdatedTime: '9:41 AM',
    priceUpdateBadge: 'Fixed Plan',
    priceComposition: STANDARD_PRICE_COMPOSITION,
    seriesByTimeframe: {
      '1D': {
        changePercent: 0,
        changeAmountKobo: 0,
        highKobo: 900_000,
        lowKobo: 900_000,
        points: [9, 9, 9, 9, 9],
      },
      '1W': {
        changePercent: 0,
        changeAmountKobo: 0,
        highKobo: 900_000,
        lowKobo: 900_000,
        points: [9, 9, 9, 9, 9],
      },
      '1M': {
        changePercent: 0,
        changeAmountKobo: 0,
        highKobo: 900_000,
        lowKobo: 900_000,
        points: [9, 9, 9, 9, 9],
      },
      '3M': {
        changePercent: 0,
        changeAmountKobo: 0,
        highKobo: 900_000,
        lowKobo: 900_000,
        points: [9, 9, 9, 9, 9],
      },
      '1Y': {
        changePercent: 0,
        changeAmountKobo: 0,
        highKobo: 900_000,
        lowKobo: 900_000,
        points: [9, 9, 9, 9, 9],
      },
      All: {
        changePercent: 0,
        changeAmountKobo: 0,
        highKobo: 900_000,
        lowKobo: 900_000,
        points: [9, 9, 9, 9, 9],
      },
    },
    auditTrail: [
      {
        id: 'land-m-1',
        timestampLabel: 'Nov 1 · 8:00 AM',
        previousPriceKobo: 900_000,
        updatedPriceKobo: 900_000,
        reason: 'Monthly subscription rate unchanged for Q4 2026',
      },
    ],
    ctaLabel: 'Subscribe Now',
  },
  'land-large': {
    id: 'land-large',
    symbol: 'LAND-L',
    name: 'Large Plot',
    tagline: 'High-capacity farmland plot for serious crop diversification',
    category: 'Land',
    subcategory: 'Farmland Plots',
    imageKey: 'asset-farmland',
    riskLevel: 'Low Risk',
    unitPriceKobo: 1_600_000,
    priceSuffix: '/mo',
    cycleValue: '800 sqm',
    cycleLabel: 'Plot Size',
    returnValue: '20 LU',
    returnLabel: 'Capacity',
    locationValue: '60 Days',
    locationLabel: 'Grace Period',
    landAreaSqm: 800,
    landCapacityUnits: 20,
    plantableExamples: [
      'Up to 20 Maize units',
      'Supports Root, Grain & Vegetable mixes',
    ],
    priceUpdatedDate: 'Nov 30, 2026',
    priceUpdatedTime: '9:41 AM',
    priceUpdateBadge: 'Fixed Plan',
    priceComposition: STANDARD_PRICE_COMPOSITION,
    seriesByTimeframe: {
      '1D': {
        changePercent: 0,
        changeAmountKobo: 0,
        highKobo: 1_600_000,
        lowKobo: 1_600_000,
        points: [16, 16, 16, 16, 16],
      },
      '1W': {
        changePercent: 0,
        changeAmountKobo: 0,
        highKobo: 1_600_000,
        lowKobo: 1_600_000,
        points: [16, 16, 16, 16, 16],
      },
      '1M': {
        changePercent: 0,
        changeAmountKobo: 0,
        highKobo: 1_600_000,
        lowKobo: 1_600_000,
        points: [16, 16, 16, 16, 16],
      },
      '3M': {
        changePercent: 0,
        changeAmountKobo: 0,
        highKobo: 1_600_000,
        lowKobo: 1_600_000,
        points: [16, 16, 16, 16, 16],
      },
      '1Y': {
        changePercent: 0,
        changeAmountKobo: 0,
        highKobo: 1_600_000,
        lowKobo: 1_600_000,
        points: [16, 16, 16, 16, 16],
      },
      All: {
        changePercent: 0,
        changeAmountKobo: 0,
        highKobo: 1_600_000,
        lowKobo: 1_600_000,
        points: [16, 16, 16, 16, 16],
      },
    },
    auditTrail: [
      {
        id: 'land-l-1',
        timestampLabel: 'Nov 1 · 8:00 AM',
        previousPriceKobo: 1_600_000,
        updatedPriceKobo: 1_600_000,
        reason: 'Monthly subscription rate unchanged for Q4 2026',
      },
    ],
    ctaLabel: 'Subscribe Now',
  },
  'palm-tree': {
    id: 'palm-tree',
    symbol: 'PALM',
    name: 'Palm Tree',
    tagline: 'Mature oil & kernel palm plantation leased by unit (1–3 yrs)',
    category: 'Plantations',
    subcategory: 'Perennial Trees',
    imageKey: 'asset-farmland',
    riskLevel: 'Low Risk',
    unitPriceKobo: 18_000_000,
    priceSuffix: '/yr',
    cycleValue: '1–3 Years',
    cycleLabel: 'Lease Term',
    returnValue: '5 Trees',
    returnLabel: 'Per Unit',
    locationValue: 'Edo Estate',
    locationLabel: 'Location',
    treesPerUnit: 5,
    unitAreaSqm: 350,
    earlyExitPolicy:
      'Resell remaining lease to other investors (fee shown first)',
    priceUpdatedDate: 'Nov 30, 2026',
    priceUpdatedTime: '9:41 AM',
    priceUpdateBadge: 'Real-Time',
    priceComposition: STANDARD_PRICE_COMPOSITION,
    seriesByTimeframe: {
      '1D': {
        changePercent: 1.2,
        changeAmountKobo: 210_000,
        highKobo: 18_120_000,
        lowKobo: 17_750_000,
        points: [177, 178, 178.4, 179.2, 180],
      },
      '1W': {
        changePercent: 3.8,
        changeAmountKobo: 660_000,
        highKobo: 18_120_000,
        lowKobo: 17_340_000,
        points: [173.4, 174.6, 176.0, 177.2, 178.9, 180],
      },
      '1M': {
        changePercent: 9.2,
        changeAmountKobo: 1_515_000,
        highKobo: 18_120_000,
        lowKobo: 16_480_000,
        points: [164.8, 167.2, 169.5, 172.0, 175.4, 177.8, 180],
      },
      '3M': {
        changePercent: 15.6,
        changeAmountKobo: 2_430_000,
        highKobo: 18_120_000,
        lowKobo: 15_570_000,
        points: [155.7, 160.2, 164.0, 168.8, 172.5, 176.4, 180],
      },
      '1Y': {
        changePercent: 24.1,
        changeAmountKobo: 3_495_000,
        highKobo: 18_120_000,
        lowKobo: 14_500_000,
        points: [145.0, 151.0, 157.5, 163.0, 169.5, 174.8, 180],
      },
      All: {
        changePercent: 33.0,
        changeAmountKobo: 4_460_000,
        highKobo: 18_120_000,
        lowKobo: 13_540_000,
        points: [135.4, 143.0, 151.2, 159.4, 167.0, 174.2, 180],
      },
    },
    auditTrail: [
      {
        id: 'palm-1',
        timestampLabel: 'Today · 9:41 AM',
        previousPriceKobo: 17_340_000,
        updatedPriceKobo: 18_000_000,
        reason: 'Crude palm oil & kernel off-take contracts revised upward',
      },
      {
        id: 'palm-2',
        timestampLabel: 'Nov 24 · 11:00 AM',
        previousPriceKobo: 16_850_000,
        updatedPriceKobo: 17_340_000,
        reason: 'Edo Estate fresh fruit bunch yield benchmark updated',
      },
    ],
    ctaLabel: 'Lease Plantation',
  },
  cashew: {
    id: 'cashew',
    symbol: 'CSHW',
    name: 'Cashew',
    tagline: 'Established export-grade cashew orchard leased by unit',
    category: 'Plantations',
    subcategory: 'Perennial Trees',
    imageKey: 'asset-farmland',
    riskLevel: 'Low Risk',
    unitPriceKobo: 15_000_000,
    priceSuffix: '/yr',
    cycleValue: '1–3 Years',
    cycleLabel: 'Lease Term',
    returnValue: '8 Trees',
    returnLabel: 'Per Unit',
    locationValue: 'Kogi Estate',
    locationLabel: 'Location',
    treesPerUnit: 8,
    unitAreaSqm: 500,
    earlyExitPolicy:
      'Resell remaining lease to other investors (fee shown first)',
    priceUpdatedDate: 'Nov 30, 2026',
    priceUpdatedTime: '9:41 AM',
    priceUpdateBadge: 'Real-Time',
    priceComposition: STANDARD_PRICE_COMPOSITION,
    seriesByTimeframe: {
      '1D': {
        changePercent: 0.9,
        changeAmountKobo: 134_000,
        highKobo: 15_090_000,
        lowKobo: 14_820_000,
        points: [148.2, 148.6, 149.1, 149.5, 150],
      },
      '1W': {
        changePercent: 3.1,
        changeAmountKobo: 451_000,
        highKobo: 15_090_000,
        lowKobo: 14_540_000,
        points: [145.4, 146.5, 147.2, 148.3, 149.1, 150],
      },
      '1M': {
        changePercent: 7.9,
        changeAmountKobo: 1_098_000,
        highKobo: 15_090_000,
        lowKobo: 13_900_000,
        points: [139.0, 141.2, 143.0, 145.4, 147.1, 148.8, 150],
      },
      '3M': {
        changePercent: 13.8,
        changeAmountKobo: 1_818_000,
        highKobo: 15_090_000,
        lowKobo: 13_180_000,
        points: [131.8, 134.5, 138.0, 141.2, 144.6, 147.8, 150],
      },
      '1Y': {
        changePercent: 21.5,
        changeAmountKobo: 2_654_000,
        highKobo: 15_090_000,
        lowKobo: 12_340_000,
        points: [123.4, 128.0, 132.5, 137.0, 142.0, 146.2, 150],
      },
      All: {
        changePercent: 28.4,
        changeAmountKobo: 3_317_000,
        highKobo: 15_090_000,
        lowKobo: 11_680_000,
        points: [116.8, 122.4, 128.0, 134.2, 139.8, 145.1, 150],
      },
    },
    auditTrail: [
      {
        id: 'cshw-1',
        timestampLabel: 'Today · 9:41 AM',
        previousPriceKobo: 14_549_000,
        updatedPriceKobo: 15_000_000,
        reason: 'Raw cashew nut export parity strengthened in Kogi corridor',
      },
    ],
    ctaLabel: 'Lease Plantation',
  },
};

function buildScaledSeries(
  unitPriceKobo: number,
  monthlyChangePercent: number,
  sparklinePoints: readonly number[],
): Record<AssetChartTimeframe, AssetTimeframeSeries> {
  const basePoints =
    sparklinePoints.length > 0 ? sparklinePoints : [12, 14, 15, 17, 18, 20];

  const makeEntry = (multiplier: number): AssetTimeframeSeries => {
    const percent = Number((monthlyChangePercent * multiplier).toFixed(1));
    const changeAmountKobo = Math.round(
      unitPriceKobo * (percent / (100 + percent)),
    );
    const lowKobo = Math.max(100, unitPriceKobo - Math.abs(changeAmountKobo));
    const highKobo = Math.round(unitPriceKobo * 1.015);
    return {
      changePercent: percent,
      changeAmountKobo,
      highKobo,
      lowKobo,
      points: basePoints,
    };
  };

  return {
    '1D': makeEntry(0.18),
    '1W': makeEntry(0.45),
    '1M': makeEntry(1),
    '3M': makeEntry(1.85),
    '1Y': makeEntry(2.9),
    All: makeEntry(3.6),
  };
}

function buildDetailFromCatalogAsset(row: MarketAssetRow): AssetDetailData {
  const locationByCategory = (() => {
    if (row.regionTag) {
      return row.regionTag;
    }
    if (row.category === 'Plantations') {
      return 'Ondo / Edo';
    }
    if (row.category === 'Crops') {
      return 'Kaduna Belt';
    }
    if (row.subcategory === 'Aquaculture') {
      return 'Ogun Pond';
    }
    return 'Oyo Farm';
  })();

  if (row.category === 'Plantations') {
    const trees = row.treesPerUnit ?? 5;
    const areaSqm = row.unitAreaSqm ?? 400;
    return {
      id: row.id,
      symbol: row.symbol,
      name: row.name,
      tagline: `Established ${row.name.toLowerCase()} plantation leased by unit (${trees} trees)`,
      category: row.category,
      subcategory: row.subcategory,
      imageKey: row.imageKey,
      riskLevel: 'Low Risk',
      unitPriceKobo: row.unitPriceKobo,
      priceSuffix: '/yr',
      cycleValue: '1–3 Years',
      cycleLabel: 'Lease Term',
      returnValue: `${trees} Trees`,
      returnLabel: 'Per Unit',
      locationValue: locationByCategory,
      locationLabel: 'Location',
      treesPerUnit: trees,
      unitAreaSqm: areaSqm,
      regionTag: row.regionTag,
      earlyExitPolicy:
        'Resell remaining lease to other investors (fee shown first)',
      priceUpdatedDate: 'Nov 30, 2026',
      priceUpdatedTime: '9:41 AM',
      priceUpdateBadge: 'Real-Time',
      priceComposition: STANDARD_PRICE_COMPOSITION,
      seriesByTimeframe: buildScaledSeries(
        row.unitPriceKobo,
        row.changePercent,
        row.sparklinePoints,
      ),
      auditTrail: [
        {
          id: `${row.id}-audit-1`,
          timestampLabel: 'Today · 9:41 AM',
          previousPriceKobo: Math.round(row.unitPriceKobo * 0.96),
          updatedPriceKobo: row.unitPriceKobo,
          reason: `${row.name} annual estate valuation & yield projection updated`,
        },
      ],
      ctaLabel: 'Lease Plantation',
    };
  }

  if (row.category === 'Crops') {
    const landUnits = row.requiredLandUnits ?? 1;
    const cycleDisplay = row.subtitle?.split('·')[0]?.trim() ?? '4–6 Months';
    return {
      id: row.id,
      symbol: row.symbol,
      name: row.name,
      tagline: `Managed ${row.name.toLowerCase()} cultivation (${row.subcategory})`,
      category: row.category,
      subcategory: row.subcategory,
      imageKey: row.imageKey,
      riskLevel: 'Low Risk',
      unitPriceKobo: row.unitPriceKobo,
      cycleValue: cycleDisplay,
      cycleLabel: 'Cycle',
      returnValue: `${landUnits} LU / unit`,
      returnLabel: 'Land Need',
      locationValue: locationByCategory,
      locationLabel: 'Location',
      requiredLandUnits: landUnits,
      userFreeLandUnits: 4,
      userTotalLandUnits: 10,
      regionTag: row.regionTag,
      priceUpdatedDate: 'Nov 30, 2026',
      priceUpdatedTime: '9:41 AM',
      priceUpdateBadge: 'Real-Time',
      priceComposition: STANDARD_PRICE_COMPOSITION,
      seriesByTimeframe: buildScaledSeries(
        row.unitPriceKobo,
        row.changePercent,
        row.sparklinePoints,
      ),
      auditTrail: [
        {
          id: `${row.id}-audit-1`,
          timestampLabel: 'Today · 9:41 AM',
          previousPriceKobo: Math.round(row.unitPriceKobo * 0.96),
          updatedPriceKobo: row.unitPriceKobo,
          reason: `AFEX & NCX ${row.name.toLowerCase()} spot benchmark updated`,
        },
      ],
      ctaLabel: 'Invest Now',
    };
  }

  const cycleDisplay = row.subtitle?.split('·')[0]?.trim() ?? '5–6 Months';
  const riskLevel =
    row.subcategory === 'Aquaculture' || row.regionTag?.includes('Niche')
      ? 'Medium Risk'
      : 'Low Risk';

  return {
    id: row.id,
    symbol: row.symbol,
    name: row.name,
    tagline: `Managed ${row.name.toLowerCase()} unit (${row.subcategory})`,
    category: row.category,
    subcategory: row.subcategory,
    imageKey: row.imageKey,
    riskLevel,
    unitPriceKobo: row.unitPriceKobo,
    cycleValue: cycleDisplay,
    cycleLabel: 'Cycle',
    returnValue: '15–22%',
    returnLabel: 'Est. Return',
    locationValue: locationByCategory,
    locationLabel: 'Location',
    regionTag: row.regionTag,
    priceUpdatedDate: 'Nov 30, 2026',
    priceUpdatedTime: '9:41 AM',
    priceUpdateBadge: 'Real-Time',
    priceComposition: STANDARD_PRICE_COMPOSITION,
    seriesByTimeframe: buildScaledSeries(
      row.unitPriceKobo,
      row.changePercent,
      row.sparklinePoints,
    ),
    auditTrail: [
      {
        id: `${row.id}-audit-1`,
        timestampLabel: 'Today · 9:41 AM',
        previousPriceKobo: Math.round(row.unitPriceKobo * 0.96),
        updatedPriceKobo: row.unitPriceKobo,
        reason: `Internal farm sales & analyst desk benchmark updated for ${row.name}`,
      },
    ],
    ctaLabel: 'Invest Now',
  };
}

export function getAssetDetailById(assetId: string): AssetDetailData {
  const curatedDetail = ASSET_DETAIL_CATALOG[assetId];
  if (curatedDetail) {
    return curatedDetail;
  }

  if (assetId === 'catfish') {
    return {
      ...ASSET_DETAIL_CATALOG['fish-farming']!,
      id: 'catfish',
      symbol: 'CFSH',
      name: 'Catfish',
      tagline: 'Managed catfish aquaculture batch',
    };
  }

  const catalogMatch = MARKET_CATALOG_ASSETS.find(
    (item) => item.id === assetId,
  );
  if (catalogMatch) {
    return buildDetailFromCatalogAsset(catalogMatch);
  }

  return ASSET_DETAIL_CATALOG.cattle!;
}

export function useAssetDetail(assetId: string) {
  const detailQuery = useQuery({
    queryKey: AGROCHORD_QUERY_KEYS.assetDetail(assetId),
    queryFn: () => agrochordApiClient.getAssetDetail(assetId),
    enabled: Boolean(assetId),
  });

  const asset = detailQuery.data
    ? mapCatalogAssetDetailToUi(detailQuery.data)
    : getAssetDetailById(assetId);
  const defaultTargetNaira = String(
    Math.round((asset.unitPriceKobo / 100) * 1.05),
  );

  const [activeTab, setActiveTab] = useState<AssetDetailTab>('overview');
  const [selectedTimeframe, setSelectedTimeframe] =
    useState<AssetChartTimeframe>('1M');
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isPriceAlertEnabled, setIsPriceAlertEnabled] = useState(false);
  const [priceAlertTargetNaira, setPriceAlertTargetNaira] =
    useState<string>(defaultTargetNaira);
  const [priceAlertDirection, setPriceAlertDirection] =
    useState<PriceAlertDirection>('above');

  const activeSeries = asset.seriesByTimeframe[selectedTimeframe];

  const toggleBookmark = () => {
    setIsBookmarked((previous) => !previous);
  };

  const togglePriceAlert = () => {
    setIsPriceAlertEnabled((previous) => !previous);
  };

  const updatePriceAlertTarget = (rawText: string) => {
    setPriceAlertTargetNaira(rawText.replace(/[^0-9]/g, ''));
  };

  return {
    asset,
    activeSeries,
    activeTab,
    setActiveTab,
    selectedTimeframe,
    setSelectedTimeframe,
    isBookmarked,
    toggleBookmark,
    isPriceAlertEnabled,
    togglePriceAlert,
    priceAlertTargetNaira,
    updatePriceAlertTarget,
    priceAlertDirection,
    setPriceAlertDirection,
    rawDetail: detailQuery.data,
    isLoading: detailQuery.isLoading,
  };
}

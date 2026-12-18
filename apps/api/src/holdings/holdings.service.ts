import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  type AssetCategory as SharedAssetCategory,
  type CancelListingResult,
  type CreateYieldPayoutResult,
  DeliveryTierType as SharedDeliveryTierType,
  type FulfillmentMutationResult,
  type FulfillmentOrderItem,
  FulfillmentOrderStatus as SharedFulfillmentOrderStatus,
  FulfillmentOrderType as SharedFulfillmentOrderType,
  type FulfillmentTimelineStep,
  type HoldingDetail,
  type HoldingItem,
  type HoldingsListResponse,
  type HoldingsSummary,
  type HoldingStatus as SharedHoldingStatus,
  type MarketListingItem,
  type MarketListingStatus as SharedMarketListingStatus,
  type MarketSellerType as SharedMarketSellerType,
  type MarketTradeItem,
  type PurchaseHoldingResult,
  type ReturnsListResponse,
  type SellHoldingChannel,
  type SellHoldingResult,
  type YieldPayoutItem,
} from '@agrochord/types';
import type {
  CreateYieldPayoutInput,
  DeliverHoldingInput,
  HoldingsListQueryInput,
  ProcessHoldingInput,
  PurchaseAssetInput,
  ReturnsListQueryInput,
  SellHoldingInput,
} from '@agrochord/validators';
import {
  AssetCategory,
  type Asset,
  type AssetHolding,
  DeliveryTierType,
  type FulfillmentOrder,
  FulfillmentOrderStatus,
  FulfillmentOrderType,
  HoldingStatus,
  type MarketListing,
  MarketListingStatus,
  type MarketTrade,
  MarketSellerType,
  Prisma,
  SubscriptionStatus,
  WalletTransactionKind,
  type YieldPayout,
} from '@prisma/client';
import { randomUUID } from 'node:crypto';
import { AssetsService, serializeCatalogAsset } from '../assets/assets.service';
import type { ValidatedEnv } from '../config/env.validation';
import { PrismaService } from '../database/prisma.service';
import {
  formatNairaKobo,
  LedgerService,
  SYSTEM_ACCOUNT_CODES,
} from '../wallet/ledger.service';
import {
  buildFulfillmentTimeline,
  DELIVERY_FEE_BY_TIER,
  findProcessingOptionForCategory,
  listProcessingOptionsForCategory,
} from './fulfillment-options';

const DAY_IN_MS = 24 * 60 * 60 * 1000;
const BASIS_POINTS_DIVISOR = 10_000n;
const MARKET_PLATFORM_FEE_BPS = 1000n;
const INTERACTIVE_TX_OPTIONS = {
  maxWait: 10000,
  timeout: 45000,
} as const;

type MarketListingWithAsset = MarketListing & {
  asset: Pick<Asset, 'id' | 'slug' | 'name'>;
};

type YieldPayoutWithHolding = YieldPayout & {
  holding: Pick<AssetHolding, 'id' | 'assetId'> & {
    asset: Pick<Asset, 'id' | 'slug' | 'name'>;
  };
};

type HoldingWithRelations = AssetHolding & {
  asset: Asset;
  marketListings: MarketListingWithAsset[];
  fulfillmentOrders: FulfillmentOrder[];
  yieldPayouts: YieldPayout[];
};

type HoldingDetailWithRelations = HoldingWithRelations & {
  buyerMarketTrades: MarketTrade[];
};

interface LockedSubscriptionRow {
  id: string;
  totalCapacityUnits: number;
  usedCapacityUnits: number;
}

interface LockedListingRow {
  id: string;
  holdingId: string;
  sellerUserId: string;
  remainingQuantity: number;
}

const FULL_HOLDING_INCLUDE = {
  asset: true,
  marketListings: {
    orderBy: { createdAt: 'desc' },
    include: {
      asset: {
        select: { id: true, slug: true, name: true },
      },
    },
  },
  fulfillmentOrders: {
    orderBy: { createdAt: 'desc' },
  },
  yieldPayouts: {
    orderBy: [{ paidAt: 'desc' }, { createdAt: 'desc' }],
  },
} satisfies Prisma.AssetHoldingInclude;

function calculateMaturityProgressPercent(
  purchasedAt: Date,
  estimatedMaturityAt: Date,
  status: HoldingStatus,
): number {
  if (status !== HoldingStatus.ACTIVE_GROWING) {
    return 100;
  }

  const totalDurationMs =
    estimatedMaturityAt.getTime() - purchasedAt.getTime();
  if (totalDurationMs <= 0) {
    return 100;
  }

  const elapsedMs = Date.now() - purchasedAt.getTime();
  if (elapsedMs <= 0) {
    return 0;
  }

  return Math.min(100, Math.round((elapsedMs / totalDurationMs) * 100));
}

function serializeMarketListing(
  listing: MarketListingWithAsset,
): MarketListingItem {
  return {
    id: listing.id,
    holdingId: listing.holdingId,
    sellerUserId: listing.sellerUserId,
    assetId: listing.assetId,
    assetSlug: listing.asset.slug,
    assetName: listing.asset.name,
    originalQuantity: listing.originalQuantity,
    remainingQuantity: listing.remainingQuantity,
    unitPriceKobo: Number(listing.unitPriceKobo),
    channel: listing.channel === 'BULK' ? 'BULK' : 'MARKET',
    status: listing.status as SharedMarketListingStatus,
    cancelledAt: listing.cancelledAt ? listing.cancelledAt.toISOString() : null,
    filledAt: listing.filledAt ? listing.filledAt.toISOString() : null,
    createdAt: listing.createdAt.toISOString(),
    updatedAt: listing.updatedAt.toISOString(),
  };
}

function serializeMarketTrade(trade: MarketTrade): MarketTradeItem {
  return {
    id: trade.id,
    assetId: trade.assetId,
    buyerHoldingId: trade.buyerHoldingId,
    buyerUserId: trade.buyerUserId,
    sellerType: trade.sellerType as SharedMarketSellerType,
    sellerUserId: trade.sellerUserId,
    marketListingId: trade.marketListingId,
    quantity: trade.quantity,
    unitPriceKobo: Number(trade.unitPriceKobo),
    grossAmountKobo: Number(trade.grossAmountKobo),
    feeAmountKobo: Number(trade.feeAmountKobo),
    sellerNetAmountKobo: Number(trade.sellerNetAmountKobo),
    reference: trade.reference,
    createdAt: trade.createdAt.toISOString(),
  };
}

function parseTimeline(
  order: FulfillmentOrder,
): FulfillmentTimelineStep[] {
  if (Array.isArray(order.timelineJson)) {
    const parsedSteps: FulfillmentTimelineStep[] = [];
    for (const rawEntry of order.timelineJson) {
      if (typeof rawEntry === 'object' && rawEntry !== null) {
        const step = rawEntry as Record<string, unknown>;
        if (
          typeof step.status === 'string' &&
          typeof step.label === 'string' &&
          typeof step.description === 'string' &&
          typeof step.completed === 'boolean'
        ) {
          parsedSteps.push({
            status: step.status as SharedFulfillmentOrderStatus,
            label: step.label,
            description: step.description,
            completed: step.completed,
            timestamp:
              typeof step.timestamp === 'string' ? step.timestamp : null,
          });
        }
      }
    }
    if (parsedSteps.length > 0) {
      return parsedSteps;
    }
  }

  return buildFulfillmentTimeline({
    type: order.type as unknown as SharedFulfillmentOrderType,
    status: order.status as unknown as SharedFulfillmentOrderStatus,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  });
}

function serializeFulfillmentOrder(
  order: FulfillmentOrder,
): FulfillmentOrderItem {
  return {
    id: order.id,
    holdingId: order.holdingId,
    userId: order.userId,
    type: order.type as SharedFulfillmentOrderType,
    status: order.status as SharedFulfillmentOrderStatus,
    optionId: order.optionId,
    optionLabel: order.optionLabel,
    deliveryTier: order.deliveryTier
      ? (order.deliveryTier as SharedDeliveryTierType)
      : null,
    recipientName: order.recipientName,
    recipientPhone: order.recipientPhone,
    deliveryAddress: order.deliveryAddress,
    deliveryState: order.deliveryState,
    feePaidKobo: Number(order.feePaidKobo),
    reference: order.reference,
    notes: order.notes,
    timeline: parseTimeline(order),
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
  };
}

function serializeYieldPayout(
  payout: YieldPayout,
  assetInfo: Pick<Asset, 'id' | 'slug' | 'name'>,
): YieldPayoutItem {
  return {
    id: payout.id,
    holdingId: payout.holdingId,
    userId: payout.userId,
    assetId: assetInfo.id,
    assetName: assetInfo.name,
    assetSlug: assetInfo.slug,
    amountKobo: Number(payout.amountKobo),
    cycleIndex: payout.cycleIndex,
    reference: payout.reference,
    description: payout.description,
    paidAt: payout.paidAt.toISOString(),
  };
}

function serializeHoldingItem(
  holding: HoldingWithRelations,
  userListedUnits = 0,
): HoldingItem {
  const remainingQuantity = Math.max(0, holding.quantity - holding.soldQuantity);
  const currentValueKobo = Number(
    holding.asset.unitPriceKobo * BigInt(remainingQuantity),
  );
  const totalYieldEarnedKobo = holding.yieldPayouts.reduce(
    (sum, payout) => sum + payout.amountKobo,
    0n,
  );
  const activeListing =
    holding.marketListings.find(
      (listing) =>
        listing.status === MarketListingStatus.OPEN ||
        listing.status === MarketListingStatus.PARTIALLY_FILLED,
    ) ?? null;
  const latestFulfillmentOrder = holding.fulfillmentOrders[0] ?? null;

  return {
    id: holding.id,
    userId: holding.userId,
    assetId: holding.assetId,
    landSubscriptionId: holding.landSubscriptionId,
    quantity: holding.quantity,
    soldQuantity: holding.soldQuantity,
    remainingQuantity,
    allocatedLandUnits: holding.allocatedLandUnits,
    leaseYears: holding.leaseYears,
    unitPriceKobo: Number(holding.asset.unitPriceKobo),
    currentValueKobo,
    purchasePriceKobo: Number(holding.purchasePriceKobo),
    insurancePaidKobo: Number(holding.insurancePaidKobo),
    totalYieldEarnedKobo: Number(totalYieldEarnedKobo),
    purchaseReference: holding.purchaseReference,
    status: holding.status as SharedHoldingStatus,
    maturityProgressPercent: calculateMaturityProgressPercent(
      holding.purchasedAt,
      holding.estimatedMaturityAt,
      holding.status,
    ),
    purchasedAt: holding.purchasedAt.toISOString(),
    estimatedMaturityAt: holding.estimatedMaturityAt.toISOString(),
    maturedAt: holding.maturedAt ? holding.maturedAt.toISOString() : null,
    createdAt: holding.createdAt.toISOString(),
    updatedAt: holding.updatedAt.toISOString(),
    asset: serializeCatalogAsset(holding.asset, userListedUnits),
    activeListing: activeListing ? serializeMarketListing(activeListing) : null,
    latestFulfillmentOrder: latestFulfillmentOrder
      ? serializeFulfillmentOrder(latestFulfillmentOrder)
      : null,
  };
}

@Injectable()
export class HoldingsService {
  public constructor(
    private readonly prismaService: PrismaService,
    private readonly ledgerService: LedgerService,
    private readonly assetsService: AssetsService,
    private readonly configService: ConfigService<ValidatedEnv, true>,
  ) {}

  private async releaseAllocatedLandUnits(
    transactionClient: Prisma.TransactionClient,
    holding: Pick<
      AssetHolding,
      'id' | 'landSubscriptionId' | 'allocatedLandUnits'
    >,
  ): Promise<void> {
    if (!holding.landSubscriptionId || holding.allocatedLandUnits <= 0) {
      return;
    }

    const lockedSubscriptions = await transactionClient.$queryRaw<
      LockedSubscriptionRow[]
    >`SELECT id, "totalCapacityUnits", "usedCapacityUnits" FROM "LandSubscription" WHERE id = ${holding.landSubscriptionId} FOR UPDATE`;

    const subscription = lockedSubscriptions[0];
    if (subscription) {
      const nextUsedCapacity = Math.max(
        0,
        subscription.usedCapacityUnits - holding.allocatedLandUnits,
      );
      await transactionClient.landSubscription.update({
        where: { id: subscription.id },
        data: { usedCapacityUnits: nextUsedCapacity },
      });
    }

    await transactionClient.assetHolding.update({
      where: { id: holding.id },
      data: { allocatedLandUnits: 0 },
    });
  }

  private async loadHoldingOrThrow(
    userId: string,
    holdingId: string,
  ): Promise<HoldingDetailWithRelations> {
    const holding = await this.prismaService.assetHolding.findFirst({
      where: { id: holdingId, userId },
      include: {
        ...FULL_HOLDING_INCLUDE,
        buyerMarketTrades: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!holding) {
      throw new NotFoundException({
        error: 'HOLDING_NOT_FOUND',
        message: 'Agricultural holding not found',
      });
    }

    return holding;
  }

  public async purchaseAsset(
    userId: string,
    input: PurchaseAssetInput,
  ): Promise<PurchaseHoldingResult> {
    const purchaseReference = input.idempotencyKey
      ? `hold_pur_${input.idempotencyKey.trim()}`
      : `hold_pur_${randomUUID()}`;

    const transactionOutcome = await this.prismaService.$transaction(
      async (transactionClient) => {
        const asset = await transactionClient.asset.findFirst({
          where: {
            isActive: true,
            OR: [{ id: input.assetId }, { slug: input.assetId }],
          },
        });

        if (!asset) {
          throw new NotFoundException({
            error: 'ASSET_NOT_FOUND',
            message: 'Agricultural asset not found',
          });
        }

        const existingHolding =
          await transactionClient.assetHolding.findUnique({
            where: { purchaseReference },
            include: {
              ...FULL_HOLDING_INCLUDE,
              buyerMarketTrades: { orderBy: { createdAt: 'asc' } },
            },
          });

        if (existingHolding) {
          if (
            existingHolding.userId !== userId ||
            existingHolding.assetId !== asset.id ||
            existingHolding.quantity !== input.quantity
          ) {
            throw new ConflictException({
              error: 'IDEMPOTENCY_CONFLICT',
              message:
                'Purchase idempotency key was already used for another request',
            });
          }

          const wallet = await transactionClient.wallet.findUnique({
            where: { userId },
          });

          return {
            holding: existingHolding,
            trades: existingHolding.buyerMarketTrades,
            principalKobo: existingHolding.purchasePriceKobo,
            insurancePaidKobo: existingHolding.insurancePaidKobo,
            totalChargedKobo:
              existingHolding.purchasePriceKobo +
              existingHolding.insurancePaidKobo,
            walletAvailableBalanceKobo: Number(
              wallet?.availableBalanceKobo ?? 0n,
            ),
          };
        }

        const now = new Date();
        const allocatedLandUnits = asset.requiredLandUnits * input.quantity;
        let activeSubscriptionId: string | null = null;

        if (allocatedLandUnits > 0) {
          const activeSubscription =
            await transactionClient.landSubscription.findFirst({
              where: {
                userId,
                status: SubscriptionStatus.ACTIVE,
                expiresAt: { gt: now },
              },
              orderBy: { createdAt: 'desc' },
              select: { id: true },
            });

          if (!activeSubscription) {
            throw new ConflictException({
              error: 'LAND_SUBSCRIPTION_REQUIRED',
              message:
                'An active farmland subscription is required to cultivate crops that occupy land units.',
            });
          }

          const lockedSubscriptions = await transactionClient.$queryRaw<
            LockedSubscriptionRow[]
          >`SELECT id, "totalCapacityUnits", "usedCapacityUnits" FROM "LandSubscription" WHERE id = ${activeSubscription.id} FOR UPDATE`;

          const lockedSubscription = lockedSubscriptions[0];
          if (!lockedSubscription) {
            throw new NotFoundException({
              error: 'LAND_SUBSCRIPTION_NOT_FOUND',
              message: 'Farmland subscription could not be locked',
            });
          }

          const freeCapacityUnits =
            lockedSubscription.totalCapacityUnits -
            lockedSubscription.usedCapacityUnits;

          if (freeCapacityUnits < allocatedLandUnits) {
            throw new ConflictException({
              error: 'INSUFFICIENT_LAND_CAPACITY',
              message: `This purchase needs ${allocatedLandUnits} land units, but your plot has ${Math.max(0, freeCapacityUnits)} free units remaining.`,
            });
          }

          await transactionClient.landSubscription.update({
            where: { id: lockedSubscription.id },
            data: {
              usedCapacityUnits:
                lockedSubscription.usedCapacityUnits + allocatedLandUnits,
            },
          });

          activeSubscriptionId = lockedSubscription.id;
        }

        const candidateListings = await transactionClient.$queryRaw<
          LockedListingRow[]
        >`SELECT id, "holdingId", "sellerUserId", "remainingQuantity" FROM "MarketListing" WHERE "assetId" = ${asset.id} AND status::text IN ('OPEN', 'PARTIALLY_FILLED') AND "remainingQuantity" > 0 AND "sellerUserId" <> ${userId} ORDER BY "createdAt" ASC, id ASC FOR UPDATE`;

        const userPoolAvailableUnits = candidateListings.reduce(
          (sum, listing) => sum + listing.remainingQuantity,
          0,
        );

        if (
          !asset.isInfiniteSupply &&
          userPoolAvailableUnits + asset.availableUnits < input.quantity
        ) {
          throw new ConflictException({
            error: 'INSUFFICIENT_MARKET_SUPPLY',
            message: `Only ${userPoolAvailableUnits + asset.availableUnits} units are currently available in the market.`,
          });
        }

        const leaseYears =
          asset.category === AssetCategory.LAND
            ? (input.leaseYears ?? 1)
            : null;
        const effectiveMaturityDays =
          leaseYears !== null ? leaseYears * 365 : asset.maturityDays;

        const principalKobo = asset.unitPriceKobo * BigInt(input.quantity);
        const insurancePaidKobo =
          (principalKobo * BigInt(asset.insuranceRateBps)) /
          BASIS_POINTS_DIVISOR;
        const totalChargedKobo = principalKobo + insurancePaidKobo;

        const purchaseLedgerResult =
          await this.ledgerService.recordAssetPurchase(
            {
              userId,
              amountKobo: totalChargedKobo,
              grossAmountKobo: principalKobo,
              feeKobo: insurancePaidKobo,
              reference: purchaseReference,
              title: `Purchased ${input.quantity}x ${asset.name}`,
              description: `${asset.name} (${input.quantity} unit${input.quantity === 1 ? '' : 's'}) with insurance coverage`,
              iconKind: 'purchase',
              assetLabel: asset.name,
              breakdownRows: [
                {
                  label: `Asset Principal (${input.quantity}x)`,
                  value: formatNairaKobo(principalKobo),
                },
                {
                  label: 'Farm Shield Insurance',
                  value: formatNairaKobo(insurancePaidKobo),
                },
                {
                  label: 'Total Debited',
                  value: formatNairaKobo(totalChargedKobo),
                  tone: 'error',
                },
              ],
              metadata: {
                assetId: asset.id,
                assetSlug: asset.slug,
                quantity: input.quantity,
                allocatedLandUnits,
              },
            },
            transactionClient,
          );

        const estimatedMaturityAt = new Date(
          now.getTime() + effectiveMaturityDays * DAY_IN_MS,
        );

        const createdHolding = await transactionClient.assetHolding.create({
          data: {
            userId,
            assetId: asset.id,
            landSubscriptionId: activeSubscriptionId,
            quantity: input.quantity,
            soldQuantity: 0,
            allocatedLandUnits,
            leaseYears,
            purchasePriceKobo: principalKobo,
            insurancePaidKobo,
            purchaseReference,
            status: HoldingStatus.ACTIVE_GROWING,
            purchasedAt: now,
            estimatedMaturityAt,
          },
        });

        let remainingToFill = input.quantity;
        const createdTrades: MarketTrade[] = [];
        let legIndex = 0;

        for (const candidateListing of candidateListings) {
          if (remainingToFill <= 0) {
            break;
          }

          const fillQuantity = Math.min(
            remainingToFill,
            candidateListing.remainingQuantity,
          );
          if (fillQuantity <= 0) {
            continue;
          }

          legIndex += 1;
          remainingToFill -= fillQuantity;

          const nextListingRemaining =
            candidateListing.remainingQuantity - fillQuantity;
          const nextListingStatus =
            nextListingRemaining === 0
              ? MarketListingStatus.FILLED
              : MarketListingStatus.PARTIALLY_FILLED;

          await transactionClient.marketListing.update({
            where: { id: candidateListing.id },
            data: {
              remainingQuantity: nextListingRemaining,
              status: nextListingStatus,
              filledAt: nextListingRemaining === 0 ? now : null,
            },
          });

          const updatedSellerHolding =
            await transactionClient.assetHolding.update({
              where: { id: candidateListing.holdingId },
              data: {
                soldQuantity: { increment: fillQuantity },
              },
              select: {
                id: true,
                quantity: true,
                soldQuantity: true,
                landSubscriptionId: true,
                allocatedLandUnits: true,
              },
            });

          if (updatedSellerHolding.soldQuantity >= updatedSellerHolding.quantity) {
            const remainingOpenListings =
              await transactionClient.marketListing.count({
                where: {
                  holdingId: updatedSellerHolding.id,
                  status: {
                    in: [
                      MarketListingStatus.OPEN,
                      MarketListingStatus.PARTIALLY_FILLED,
                    ],
                  },
                },
              });

            if (remainingOpenListings === 0) {
              await transactionClient.assetHolding.update({
                where: { id: updatedSellerHolding.id },
                data: { status: HoldingStatus.SOLD },
              });
              await this.releaseAllocatedLandUnits(
                transactionClient,
                updatedSellerHolding,
              );
            }
          }

          const grossAmountKobo = asset.unitPriceKobo * BigInt(fillQuantity);
          const feeAmountKobo =
            (grossAmountKobo * MARKET_PLATFORM_FEE_BPS) /
            BASIS_POINTS_DIVISOR;
          const sellerNetAmountKobo = grossAmountKobo - feeAmountKobo;
          const legReference = `${purchaseReference}:leg:${legIndex}`;

          await this.ledgerService.settleMarketSaleFromEscrow(
            {
              sellerUserId: candidateListing.sellerUserId,
              grossAmountKobo,
              feeAmountKobo,
              sellerNetAmountKobo,
              reference: legReference,
              title: `Sold ${fillQuantity}x ${asset.name}`,
              description: `Matched ${fillQuantity} unit${fillQuantity === 1 ? '' : 's'} in the ${asset.name} market pool`,
              iconKind: 'sale',
              assetLabel: asset.name,
              breakdownRows: [
                {
                  label: `Gross Sale (${fillQuantity}x)`,
                  value: formatNairaKobo(grossAmountKobo),
                },
                {
                  label: 'Platform Fee (10%)',
                  value: `-${formatNairaKobo(feeAmountKobo)}`,
                },
                {
                  label: 'Net Credited',
                  value: formatNairaKobo(sellerNetAmountKobo),
                  tone: 'success',
                },
              ],
              metadata: {
                assetId: asset.id,
                marketListingId: candidateListing.id,
                buyerHoldingId: createdHolding.id,
                fillQuantity,
              },
            },
            transactionClient,
          );

          const userTrade = await transactionClient.marketTrade.create({
            data: {
              assetId: asset.id,
              buyerHoldingId: createdHolding.id,
              buyerUserId: userId,
              sellerType: MarketSellerType.USER,
              sellerUserId: candidateListing.sellerUserId,
              marketListingId: candidateListing.id,
              quantity: fillQuantity,
              unitPriceKobo: asset.unitPriceKobo,
              grossAmountKobo,
              feeAmountKobo,
              sellerNetAmountKobo,
              reference: legReference,
            },
          });
          createdTrades.push(userTrade);
        }

        if (remainingToFill > 0) {
          if (!asset.isInfiniteSupply) {
            await transactionClient.asset.update({
              where: { id: asset.id },
              data: { availableUnits: { decrement: remainingToFill } },
            });
          }

          const agrochordGrossKobo =
            asset.unitPriceKobo * BigInt(remainingToFill);
          const agrochordTrade = await transactionClient.marketTrade.create({
            data: {
              assetId: asset.id,
              buyerHoldingId: createdHolding.id,
              buyerUserId: userId,
              sellerType: MarketSellerType.AGROCHORD,
              sellerUserId: null,
              marketListingId: null,
              quantity: remainingToFill,
              unitPriceKobo: asset.unitPriceKobo,
              grossAmountKobo: agrochordGrossKobo,
              feeAmountKobo: 0n,
              sellerNetAmountKobo: agrochordGrossKobo,
              reference: `${purchaseReference}:agrochord`,
            },
          });
          createdTrades.push(agrochordTrade);
        }

        const hydratedHolding =
          await transactionClient.assetHolding.findUniqueOrThrow({
            where: { id: createdHolding.id },
            include: FULL_HOLDING_INCLUDE,
          });

        return {
          holding: hydratedHolding,
          trades: createdTrades,
          principalKobo,
          insurancePaidKobo,
          totalChargedKobo,
          walletAvailableBalanceKobo: Number(
            purchaseLedgerResult.userWallet.availableBalanceKobo,
          ),
        };
      },
      INTERACTIVE_TX_OPTIONS,
    );

    const listedUnitsMap = await this.assetsService.getUserListedUnitsMap([
      transactionOutcome.holding.assetId,
    ]);

    return {
      holding: serializeHoldingItem(
        transactionOutcome.holding,
        listedUnitsMap.get(transactionOutcome.holding.assetId) ?? 0,
      ),
      trades: transactionOutcome.trades.map(serializeMarketTrade),
      transactionReference: purchaseReference,
      principalKobo: Number(transactionOutcome.principalKobo),
      insurancePaidKobo: Number(transactionOutcome.insurancePaidKobo),
      totalChargedKobo: Number(transactionOutcome.totalChargedKobo),
      walletAvailableBalanceKobo: transactionOutcome.walletAvailableBalanceKobo,
    };
  }

  public async listHoldings(
    userId: string,
    query: HoldingsListQueryInput,
  ): Promise<HoldingsListResponse> {
    const whereClause: Prisma.AssetHoldingWhereInput = {
      userId,
      ...(query.status ? { status: query.status } : {}),
      ...(query.category ? { asset: { category: query.category } } : {}),
    };

    const skipCount = (query.page - 1) * query.limit;

    const [totalItems, paginatedHoldings, allUserHoldings] = await Promise.all([
      this.prismaService.assetHolding.count({ where: whereClause }),
      this.prismaService.assetHolding.findMany({
        where: whereClause,
        include: FULL_HOLDING_INCLUDE,
        orderBy: { purchasedAt: 'desc' },
        skip: skipCount,
        take: query.limit,
      }),
      this.prismaService.assetHolding.findMany({
        where: { userId },
        include: {
          asset: { select: { unitPriceKobo: true } },
          yieldPayouts: { select: { amountKobo: true } },
        },
      }),
    ]);

    const listedUnitsMap = await this.assetsService.getUserListedUnitsMap(
      Array.from(
        new Set(paginatedHoldings.map((holding) => holding.assetId)),
      ),
    );

    const summary = this.buildHoldingsSummary(allUserHoldings);
    const totalPages = Math.max(1, Math.ceil(totalItems / query.limit));

    return {
      items: paginatedHoldings.map((holding) =>
        serializeHoldingItem(holding, listedUnitsMap.get(holding.assetId) ?? 0),
      ),
      pagination: {
        page: query.page,
        limit: query.limit,
        totalItems,
        totalPages,
        hasNextPage: query.page < totalPages,
      },
      summary,
    };
  }

  private buildHoldingsSummary(
    holdings: Array<
      Pick<
        AssetHolding,
        'quantity' | 'soldQuantity' | 'purchasePriceKobo' | 'status'
      > & {
        asset: { unitPriceKobo: bigint };
        yieldPayouts: Array<{ amountKobo: bigint }>;
      }
    >,
  ): HoldingsSummary {
    let activeGrowingCount = 0;
    let maturedCount = 0;
    let listedCount = 0;
    let fulfillmentCount = 0;
    let completedCount = 0;
    let totalPortfolioValueKobo = 0n;
    let totalPrincipalKobo = 0n;
    let totalYieldEarnedKobo = 0n;

    for (const holding of holdings) {
      if (holding.status === HoldingStatus.ACTIVE_GROWING) {
        activeGrowingCount += 1;
      } else if (holding.status === HoldingStatus.MATURED) {
        maturedCount += 1;
      } else if (holding.status === HoldingStatus.LISTED_FOR_SALE) {
        listedCount += 1;
      } else if (
        holding.status === HoldingStatus.PROCESSING_REQUESTED ||
        holding.status === HoldingStatus.DELIVERY_REQUESTED
      ) {
        fulfillmentCount += 1;
      } else if (
        holding.status === HoldingStatus.SOLD ||
        holding.status === HoldingStatus.DELIVERED
      ) {
        completedCount += 1;
      }

      const remainingQuantity = Math.max(0, holding.quantity - holding.soldQuantity);
      if (remainingQuantity > 0) {
        totalPortfolioValueKobo +=
          holding.asset.unitPriceKobo * BigInt(remainingQuantity);
      }

      if (
        holding.status !== HoldingStatus.SOLD &&
        holding.status !== HoldingStatus.DELIVERED
      ) {
        totalPrincipalKobo += holding.purchasePriceKobo;
      }

      for (const payout of holding.yieldPayouts) {
        totalYieldEarnedKobo += payout.amountKobo;
      }
    }

    return {
      totalHoldings: holdings.length,
      activeGrowingCount,
      maturedCount,
      listedCount,
      fulfillmentCount,
      completedCount,
      totalPortfolioValueKobo: Number(totalPortfolioValueKobo),
      totalPrincipalKobo: Number(totalPrincipalKobo),
      totalYieldEarnedKobo: Number(totalYieldEarnedKobo),
    };
  }

  public async getHoldingDetail(
    userId: string,
    holdingId: string,
  ): Promise<HoldingDetail> {
    const holding = await this.loadHoldingOrThrow(userId, holdingId);
    const listedUnitsMap = await this.assetsService.getUserListedUnitsMap([
      holding.assetId,
    ]);

    const serializedHolding = serializeHoldingItem(
      holding,
      listedUnitsMap.get(holding.assetId) ?? 0,
    );

    return {
      ...serializedHolding,
      listings: holding.marketListings.map(serializeMarketListing),
      buyerTrades: holding.buyerMarketTrades.map(serializeMarketTrade),
      fulfillmentOrders: holding.fulfillmentOrders.map(serializeFulfillmentOrder),
      yieldPayouts: holding.yieldPayouts.map((payout) =>
        serializeYieldPayout(payout, holding.asset),
      ),
      availableProcessingOptions: listProcessingOptionsForCategory(
        holding.asset.category as SharedAssetCategory,
      ),
    };
  }

  public async sellHolding(
    userId: string,
    holdingId: string,
    input: SellHoldingInput,
  ): Promise<SellHoldingResult> {
    const outcome = await this.prismaService.$transaction(
      async (transactionClient) => {
        const holding = await transactionClient.assetHolding.findFirst({
          where: { id: holdingId, userId },
          include: { asset: true },
        });

        if (!holding) {
          throw new NotFoundException({
            error: 'HOLDING_NOT_FOUND',
            message: 'Agricultural holding not found',
          });
        }

        if (holding.status === HoldingStatus.ACTIVE_GROWING) {
          throw new ConflictException({
            error: 'HOLDING_NOT_MATURED',
            message:
              'Holdings can only be listed for sale after reaching maturity.',
          });
        }

        if (holding.status !== HoldingStatus.MATURED) {
          throw new ConflictException({
            error: 'HOLDING_STATUS_CONFLICT',
            message: `Cannot sell a holding with status ${holding.status}.`,
          });
        }

        const remainingAvailable = Math.max(
          0,
          holding.quantity - holding.soldQuantity,
        );
        const listQuantity = input.quantity ?? remainingAvailable;

        if (listQuantity <= 0 || listQuantity > remainingAvailable) {
          throw new BadRequestException({
            error: 'INVALID_LISTING_QUANTITY',
            message: `Quantity to sell must be between 1 and ${remainingAvailable}.`,
          });
        }

        const channel: SellHoldingChannel = input.channel;

        const createdListing = await transactionClient.marketListing.create({
          data: {
            holdingId: holding.id,
            sellerUserId: userId,
            assetId: holding.assetId,
            originalQuantity: listQuantity,
            remainingQuantity: listQuantity,
            unitPriceKobo: holding.asset.unitPriceKobo,
            channel,
            status: MarketListingStatus.OPEN,
          },
          include: {
            asset: { select: { id: true, slug: true, name: true } },
          },
        });

        await transactionClient.assetHolding.update({
          where: { id: holding.id },
          data: { status: HoldingStatus.LISTED_FOR_SALE },
        });

        const hydratedHolding =
          await transactionClient.assetHolding.findUniqueOrThrow({
            where: { id: holding.id },
            include: FULL_HOLDING_INCLUDE,
          });

        const estimatedGrossKobo =
          holding.asset.unitPriceKobo * BigInt(listQuantity);
        const estimatedFeeKobo =
          (estimatedGrossKobo * MARKET_PLATFORM_FEE_BPS) /
          BASIS_POINTS_DIVISOR;
        const estimatedNetProceedsKobo = estimatedGrossKobo - estimatedFeeKobo;

        return {
          holding: hydratedHolding,
          listing: createdListing,
          estimatedNetProceedsKobo,
        };
      },
      INTERACTIVE_TX_OPTIONS,
    );

    const listedUnitsMap = await this.assetsService.getUserListedUnitsMap([
      outcome.holding.assetId,
    ]);

    return {
      holding: serializeHoldingItem(
        outcome.holding,
        listedUnitsMap.get(outcome.holding.assetId) ?? 0,
      ),
      listing: serializeMarketListing(outcome.listing),
      estimatedNetProceedsKobo: Number(outcome.estimatedNetProceedsKobo),
      platformFeeRateBps: Number(MARKET_PLATFORM_FEE_BPS),
    };
  }

  public async cancelHoldingListing(
    userId: string,
    holdingId: string,
  ): Promise<CancelListingResult> {
    const outcome = await this.prismaService.$transaction(
      async (transactionClient) => {
        const holding = await transactionClient.assetHolding.findFirst({
          where: { id: holdingId, userId },
          include: { asset: true },
        });

        if (!holding) {
          throw new NotFoundException({
            error: 'HOLDING_NOT_FOUND',
            message: 'Agricultural holding not found',
          });
        }

        const activeListing =
          await transactionClient.marketListing.findFirst({
            where: {
              holdingId: holding.id,
              sellerUserId: userId,
              status: {
                in: [
                  MarketListingStatus.OPEN,
                  MarketListingStatus.PARTIALLY_FILLED,
                ],
              },
            },
            orderBy: { createdAt: 'desc' },
          });

        if (!activeListing) {
          throw new ConflictException({
            error: 'ACTIVE_LISTING_NOT_FOUND',
            message: 'No open market listing exists for this holding.',
          });
        }

        const cancelledListing =
          await transactionClient.marketListing.update({
            where: { id: activeListing.id },
            data: {
              status: MarketListingStatus.CANCELLED,
              cancelledAt: new Date(),
            },
            include: {
              asset: { select: { id: true, slug: true, name: true } },
            },
          });

        const nextHoldingStatus =
          holding.soldQuantity >= holding.quantity
            ? HoldingStatus.SOLD
            : HoldingStatus.MATURED;

        await transactionClient.assetHolding.update({
          where: { id: holding.id },
          data: { status: nextHoldingStatus },
        });

        const hydratedHolding =
          await transactionClient.assetHolding.findUniqueOrThrow({
            where: { id: holding.id },
            include: FULL_HOLDING_INCLUDE,
          });

        return {
          holding: hydratedHolding,
          listing: cancelledListing,
        };
      },
      INTERACTIVE_TX_OPTIONS,
    );

    const listedUnitsMap = await this.assetsService.getUserListedUnitsMap([
      outcome.holding.assetId,
    ]);

    return {
      holding: serializeHoldingItem(
        outcome.holding,
        listedUnitsMap.get(outcome.holding.assetId) ?? 0,
      ),
      listing: serializeMarketListing(outcome.listing),
    };
  }

  public async processHolding(
    userId: string,
    holdingId: string,
    input: ProcessHoldingInput,
  ): Promise<FulfillmentMutationResult> {
    const orderReference = input.idempotencyKey
      ? `ful_prc_${input.idempotencyKey.trim()}`
      : `ful_prc_${randomUUID()}`;

    const outcome = await this.prismaService.$transaction(
      async (transactionClient) => {
        const holding = await transactionClient.assetHolding.findFirst({
          where: { id: holdingId, userId },
          include: { asset: true },
        });

        if (!holding) {
          throw new NotFoundException({
            error: 'HOLDING_NOT_FOUND',
            message: 'Agricultural holding not found',
          });
        }

        const existingOrder =
          await transactionClient.fulfillmentOrder.findUnique({
            where: { reference: orderReference },
          });

        if (existingOrder) {
          if (
            existingOrder.userId !== userId ||
            existingOrder.holdingId !== holding.id ||
            existingOrder.type !== FulfillmentOrderType.PROCESSING
          ) {
            throw new ConflictException({
              error: 'IDEMPOTENCY_CONFLICT',
              message:
                'Processing idempotency key was already used for another request',
            });
          }

          const hydratedHolding =
            await transactionClient.assetHolding.findUniqueOrThrow({
              where: { id: holding.id },
              include: FULL_HOLDING_INCLUDE,
            });
          const wallet = await transactionClient.wallet.findUnique({
            where: { userId },
          });

          return {
            holding: hydratedHolding,
            order: existingOrder,
            walletAvailableBalanceKobo: Number(
              wallet?.availableBalanceKobo ?? 0n,
            ),
          };
        }

        if (holding.status !== HoldingStatus.MATURED) {
          throw new ConflictException({
            error:
              holding.status === HoldingStatus.ACTIVE_GROWING
                ? 'HOLDING_NOT_MATURED'
                : 'HOLDING_STATUS_CONFLICT',
            message:
              'Holdings can only be sent for processing when matured and unlisted.',
          });
        }

        const remainingUnits = holding.quantity - holding.soldQuantity;
        if (remainingUnits <= 0) {
          throw new ConflictException({
            error: 'NO_REMAINING_UNITS',
            message: 'This holding has no remaining units left to process.',
          });
        }

        const selectedOption = findProcessingOptionForCategory(
          input.optionId,
          holding.asset.category as SharedAssetCategory,
        );
        if (!selectedOption) {
          throw new BadRequestException({
            error: 'INVALID_PROCESSING_OPTION',
            message: `Processing option "${input.optionId}" is not available for ${holding.asset.category}.`,
          });
        }

        const feePaidKobo = BigInt(selectedOption.feeKobo);
        const debitResult = await this.ledgerService.debitUserWallet(
          {
            userId,
            systemAccountCode: SYSTEM_ACCOUNT_CODES.REVENUE,
            amountKobo: feePaidKobo,
            reference: orderReference,
            kind: WalletTransactionKind.ASSET_PURCHASE,
            title: `Processing Fee: ${selectedOption.title}`,
            description: `${remainingUnits}x ${holding.asset.name} queued for ${selectedOption.title}`,
            iconKind: 'processing',
            assetLabel: holding.asset.name,
            breakdownRows: [
              {
                label: selectedOption.title,
                value: formatNairaKobo(feePaidKobo),
                tone: 'error',
              },
            ],
            metadata: {
              holdingId: holding.id,
              optionId: selectedOption.id,
            },
          },
          transactionClient,
        );

        const now = new Date();
        const timeline = buildFulfillmentTimeline({
          type: SharedFulfillmentOrderType.PROCESSING,
          status: SharedFulfillmentOrderStatus.REQUESTED,
          createdAt: now,
          updatedAt: now,
        });

        const createdOrder = await transactionClient.fulfillmentOrder.create({
          data: {
            holdingId: holding.id,
            userId,
            type: FulfillmentOrderType.PROCESSING,
            status: FulfillmentOrderStatus.REQUESTED,
            optionId: selectedOption.id,
            optionLabel: selectedOption.title,
            feePaidKobo,
            reference: orderReference,
            notes: input.notes?.trim() ?? null,
            timelineJson: timeline as unknown as Prisma.InputJsonValue,
          },
        });

        await transactionClient.assetHolding.update({
          where: { id: holding.id },
          data: { status: HoldingStatus.PROCESSING_REQUESTED },
        });
        await this.releaseAllocatedLandUnits(transactionClient, holding);

        const hydratedHolding =
          await transactionClient.assetHolding.findUniqueOrThrow({
            where: { id: holding.id },
            include: FULL_HOLDING_INCLUDE,
          });

        return {
          holding: hydratedHolding,
          order: createdOrder,
          walletAvailableBalanceKobo: Number(
            debitResult.userWallet.availableBalanceKobo,
          ),
        };
      },
      INTERACTIVE_TX_OPTIONS,
    );

    const listedUnitsMap = await this.assetsService.getUserListedUnitsMap([
      outcome.holding.assetId,
    ]);

    return {
      holding: serializeHoldingItem(
        outcome.holding,
        listedUnitsMap.get(outcome.holding.assetId) ?? 0,
      ),
      order: serializeFulfillmentOrder(outcome.order),
      transactionReference: orderReference,
      walletAvailableBalanceKobo: outcome.walletAvailableBalanceKobo,
    };
  }

  public async deliverHolding(
    userId: string,
    holdingId: string,
    input: DeliverHoldingInput,
  ): Promise<FulfillmentMutationResult> {
    const orderReference = input.idempotencyKey
      ? `ful_dlv_${input.idempotencyKey.trim()}`
      : `ful_dlv_${randomUUID()}`;

    const outcome = await this.prismaService.$transaction(
      async (transactionClient) => {
        const holding = await transactionClient.assetHolding.findFirst({
          where: { id: holdingId, userId },
          include: { asset: true },
        });

        if (!holding) {
          throw new NotFoundException({
            error: 'HOLDING_NOT_FOUND',
            message: 'Agricultural holding not found',
          });
        }

        const existingOrder =
          await transactionClient.fulfillmentOrder.findUnique({
            where: { reference: orderReference },
          });

        if (existingOrder) {
          if (
            existingOrder.userId !== userId ||
            existingOrder.holdingId !== holding.id ||
            existingOrder.type !== FulfillmentOrderType.DELIVERY
          ) {
            throw new ConflictException({
              error: 'IDEMPOTENCY_CONFLICT',
              message:
                'Delivery idempotency key was already used for another request',
            });
          }

          const hydratedHolding =
            await transactionClient.assetHolding.findUniqueOrThrow({
              where: { id: holding.id },
              include: FULL_HOLDING_INCLUDE,
            });
          const wallet = await transactionClient.wallet.findUnique({
            where: { userId },
          });

          return {
            holding: hydratedHolding,
            order: existingOrder,
            walletAvailableBalanceKobo: Number(
              wallet?.availableBalanceKobo ?? 0n,
            ),
          };
        }

        if (holding.status !== HoldingStatus.MATURED) {
          throw new ConflictException({
            error:
              holding.status === HoldingStatus.ACTIVE_GROWING
                ? 'HOLDING_NOT_MATURED'
                : 'HOLDING_STATUS_CONFLICT',
            message:
              'Holdings can only be scheduled for delivery when matured and unlisted.',
          });
        }

        const remainingUnits = holding.quantity - holding.soldQuantity;
        if (remainingUnits <= 0) {
          throw new ConflictException({
            error: 'NO_REMAINING_UNITS',
            message: 'This holding has no remaining units left to deliver.',
          });
        }

        const feePaidKobo = DELIVERY_FEE_BY_TIER[input.deliveryTier];
        const debitResult = await this.ledgerService.debitUserWallet(
          {
            userId,
            systemAccountCode: SYSTEM_ACCOUNT_CODES.REVENUE,
            amountKobo: feePaidKobo,
            reference: orderReference,
            kind: WalletTransactionKind.ASSET_PURCHASE,
            title: `${input.deliveryTier === SharedDeliveryTierType.EXPRESS ? 'Express' : 'Standard'} Harvest Delivery`,
            description: `Physical delivery of ${remainingUnits}x ${holding.asset.name} to ${input.deliveryState}`,
            iconKind: 'delivery',
            assetLabel: holding.asset.name,
            breakdownRows: [
              {
                label: 'Dispatch Logistics Fee',
                value: formatNairaKobo(feePaidKobo),
                tone: 'error',
              },
            ],
            metadata: {
              holdingId: holding.id,
              deliveryTier: input.deliveryTier,
              deliveryState: input.deliveryState,
            },
          },
          transactionClient,
        );

        const now = new Date();
        const timeline = buildFulfillmentTimeline({
          type: SharedFulfillmentOrderType.DELIVERY,
          status: SharedFulfillmentOrderStatus.REQUESTED,
          createdAt: now,
          updatedAt: now,
        });

        const createdOrder = await transactionClient.fulfillmentOrder.create({
          data: {
            holdingId: holding.id,
            userId,
            type: FulfillmentOrderType.DELIVERY,
            status: FulfillmentOrderStatus.REQUESTED,
            deliveryTier: input.deliveryTier as unknown as DeliveryTierType,
            recipientName: input.recipientName.trim(),
            recipientPhone: input.recipientPhone.trim(),
            deliveryAddress: input.deliveryAddress.trim(),
            deliveryState: input.deliveryState.trim(),
            feePaidKobo,
            reference: orderReference,
            notes: input.notes?.trim() ?? null,
            timelineJson: timeline as unknown as Prisma.InputJsonValue,
          },
        });

        await transactionClient.assetHolding.update({
          where: { id: holding.id },
          data: { status: HoldingStatus.DELIVERY_REQUESTED },
        });
        await this.releaseAllocatedLandUnits(transactionClient, holding);

        const hydratedHolding =
          await transactionClient.assetHolding.findUniqueOrThrow({
            where: { id: holding.id },
            include: FULL_HOLDING_INCLUDE,
          });

        return {
          holding: hydratedHolding,
          order: createdOrder,
          walletAvailableBalanceKobo: Number(
            debitResult.userWallet.availableBalanceKobo,
          ),
        };
      },
      INTERACTIVE_TX_OPTIONS,
    );

    const listedUnitsMap = await this.assetsService.getUserListedUnitsMap([
      outcome.holding.assetId,
    ]);

    return {
      holding: serializeHoldingItem(
        outcome.holding,
        listedUnitsMap.get(outcome.holding.assetId) ?? 0,
      ),
      order: serializeFulfillmentOrder(outcome.order),
      transactionReference: orderReference,
      walletAvailableBalanceKobo: outcome.walletAvailableBalanceKobo,
    };
  }

  public async getHoldingFulfillment(
    userId: string,
    holdingId: string,
  ): Promise<FulfillmentOrderItem[]> {
    const holding = await this.loadHoldingOrThrow(userId, holdingId);
    return holding.fulfillmentOrders.map(serializeFulfillmentOrder);
  }

  public async getHoldingYields(
    userId: string,
    holdingId: string,
  ): Promise<YieldPayoutItem[]> {
    const holding = await this.loadHoldingOrThrow(userId, holdingId);
    return holding.yieldPayouts.map((payout) =>
      serializeYieldPayout(payout, holding.asset),
    );
  }

  public async recordYieldPayout(
    holdingId: string,
    input: CreateYieldPayoutInput,
  ): Promise<CreateYieldPayoutResult> {
    const payoutReference = input.idempotencyKey
      ? `yld_${input.idempotencyKey.trim()}`
      : `yld_${randomUUID()}`;

    const outcome = await this.prismaService.$transaction(
      async (transactionClient) => {
        const holding = await transactionClient.assetHolding.findUnique({
          where: { id: holdingId },
          include: { asset: true },
        });

        if (!holding) {
          throw new NotFoundException({
            error: 'HOLDING_NOT_FOUND',
            message: 'Agricultural holding not found',
          });
        }

        const existingPayout = await transactionClient.yieldPayout.findUnique({
          where: { reference: payoutReference },
        });

        if (existingPayout) {
          if (
            existingPayout.holdingId !== holding.id ||
            existingPayout.amountKobo !== BigInt(input.amountKobo)
          ) {
            throw new ConflictException({
              error: 'IDEMPOTENCY_CONFLICT',
              message:
                'Yield payout idempotency key was already used for another request',
            });
          }

          const wallet = await transactionClient.wallet.findUnique({
            where: { userId: holding.userId },
          });

          return {
            payout: existingPayout,
            asset: holding.asset,
            walletAvailableBalanceKobo: Number(
              wallet?.availableBalanceKobo ?? 0n,
            ),
          };
        }

        if (
          holding.status === HoldingStatus.SOLD ||
          holding.status === HoldingStatus.DELIVERED
        ) {
          throw new ConflictException({
            error: 'HOLDING_CLOSED',
            message:
              'Cannot disburse recurring yields to a sold or delivered holding.',
          });
        }

        const payoutCount = await transactionClient.yieldPayout.count({
          where: { holdingId: holding.id },
        });
        const cycleIndex = input.cycleIndex ?? payoutCount + 1;
        const amountKobo = BigInt(input.amountKobo);

        const creditResult = await this.ledgerService.creditUserWallet(
          {
            userId: holding.userId,
            systemAccountCode: SYSTEM_ACCOUNT_CODES.REVENUE,
            amountKobo,
            reference: payoutReference,
            kind: WalletTransactionKind.YIELD_PAYOUT,
            title: `${holding.asset.name} Yield Payout`,
            description:
              input.description?.trim() ??
              `Cycle #${cycleIndex} recurring harvest return for ${holding.asset.name}`,
            iconKind: 'yield',
            assetLabel: holding.asset.name,
            breakdownRows: [
              {
                label: `Yield Cycle #${cycleIndex}`,
                value: formatNairaKobo(amountKobo),
                tone: 'success',
              },
            ],
            metadata: {
              holdingId: holding.id,
              assetId: holding.assetId,
              cycleIndex,
            },
          },
          transactionClient,
        );

        const createdPayout = await transactionClient.yieldPayout.create({
          data: {
            holdingId: holding.id,
            userId: holding.userId,
            amountKobo,
            cycleIndex,
            reference: payoutReference,
            description: input.description?.trim() ?? null,
          },
        });

        return {
          payout: createdPayout,
          asset: holding.asset,
          walletAvailableBalanceKobo: Number(
            creditResult.userWallet.availableBalanceKobo,
          ),
        };
      },
      INTERACTIVE_TX_OPTIONS,
    );

    return {
      yieldPayout: serializeYieldPayout(outcome.payout, outcome.asset),
      transactionReference: payoutReference,
      walletAvailableBalanceKobo: outcome.walletAvailableBalanceKobo,
    };
  }

  public async listReturns(
    userId: string,
    query: ReturnsListQueryInput,
  ): Promise<ReturnsListResponse> {
    const whereClause: Prisma.YieldPayoutWhereInput = {
      userId,
      ...(query.holdingId ? { holdingId: query.holdingId } : {}),
    };

    const skipCount = (query.page - 1) * query.limit;

    const [totalItems, payouts, totalYieldAggregate, recurringHoldingsCount] =
      await Promise.all([
        this.prismaService.yieldPayout.count({ where: whereClause }),
        this.prismaService.yieldPayout.findMany({
          where: whereClause,
          include: {
            holding: {
              select: {
                id: true,
                assetId: true,
                asset: {
                  select: { id: true, slug: true, name: true },
                },
              },
            },
          },
          orderBy: [{ paidAt: 'desc' }, { createdAt: 'desc' }],
          skip: skipCount,
          take: query.limit,
        }),
        this.prismaService.yieldPayout.aggregate({
          where: { userId },
          _sum: { amountKobo: true },
          _count: { _all: true },
        }),
        this.prismaService.assetHolding.count({
          where: {
            userId,
            status: {
              in: [HoldingStatus.ACTIVE_GROWING, HoldingStatus.MATURED],
            },
            asset: { supportsRecurringYield: true },
          },
        }),
      ]);

    const totalPages = Math.max(1, Math.ceil(totalItems / query.limit));

    return {
      items: payouts.map((payout: YieldPayoutWithHolding) =>
        serializeYieldPayout(payout, payout.holding.asset),
      ),
      pagination: {
        page: query.page,
        limit: query.limit,
        totalItems,
        totalPages,
        hasNextPage: query.page < totalPages,
      },
      summary: {
        totalYieldEarnedKobo: Number(
          totalYieldAggregate._sum.amountKobo ?? 0n,
        ),
        payoutCount: totalYieldAggregate._count._all,
        recurringHoldingsCount,
      },
    };
  }

  public async matureHoldingInDev(
    userId: string,
    holdingId: string,
  ): Promise<HoldingItem> {
    const nodeEnv = this.configService.get('NODE_ENV', { infer: true });
    if (nodeEnv === 'production') {
      throw new ForbiddenException({
        error: 'DEV_ENDPOINT_DISABLED',
        message: 'Simulated maturity is disabled in production',
      });
    }

    const holding = await this.loadHoldingOrThrow(userId, holdingId);
    if (holding.status !== HoldingStatus.ACTIVE_GROWING) {
      throw new ConflictException({
        error: 'HOLDING_STATUS_CONFLICT',
        message: `Holding is already in status ${holding.status}.`,
      });
    }

    const now = new Date();
    const updatedHolding = await this.prismaService.assetHolding.update({
      where: { id: holding.id },
      data: {
        status: HoldingStatus.MATURED,
        maturedAt: now,
        estimatedMaturityAt: now,
      },
      include: FULL_HOLDING_INCLUDE,
    });

    const listedUnitsMap = await this.assetsService.getUserListedUnitsMap([
      updatedHolding.assetId,
    ]);

    return serializeHoldingItem(
      updatedHolding,
      listedUnitsMap.get(updatedHolding.assetId) ?? 0,
    );
  }
}

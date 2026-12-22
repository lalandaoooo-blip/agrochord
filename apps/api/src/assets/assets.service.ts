import { Injectable, NotFoundException } from '@nestjs/common';
import type {
  AssetCategory as SharedAssetCategory,
  AssetPriceAuditItem,
  AssetPriceCompositionItem,
  AssetsListResponse,
  CatalogAssetDetail,
  CatalogAssetItem,
  CatalogRiskLevel as SharedCatalogRiskLevel,
  MarketCapApiSummary,
} from '@agrochord/types';
import type {
  AssetsListQueryInput,
  UpdateAssetPriceInput,
} from '@agrochord/validators';
import {
  AssetCategory,
  type Asset,
  type AssetPriceSnapshot,
  MarketListingStatus,
  Prisma,
  SubscriptionStatus,
} from '@prisma/client';
import { PrismaService } from '../database/prisma.service';

const INTERACTIVE_TX_OPTIONS = {
  maxWait: 10000,
  timeout: 15000,
} as const;

function parsePriceComposition(
  rawValue: Prisma.JsonValue | null,
): AssetPriceCompositionItem[] {
  if (!Array.isArray(rawValue)) {
    return [];
  }

  const items: AssetPriceCompositionItem[] = [];
  for (const entry of rawValue) {
    if (typeof entry === 'object' && entry !== null) {
      const candidate = entry as Record<string, unknown>;
      if (
        typeof candidate.id === 'string' &&
        typeof candidate.label === 'string' &&
        typeof candidate.percentage === 'number' &&
        (candidate.tone === 'forest' ||
          candidate.tone === 'success' ||
          candidate.tone === 'accent' ||
          candidate.tone === 'muted')
      ) {
        items.push({
          id: candidate.id,
          label: candidate.label,
          percentage: candidate.percentage,
          tone: candidate.tone,
        });
      }
    }
  }
  return items;
}

function parseSparklinePoints(rawValue: Prisma.JsonValue | null): number[] {
  if (!Array.isArray(rawValue)) {
    return [];
  }

  const points: number[] = [];
  for (const entry of rawValue) {
    if (typeof entry === 'number' && Number.isFinite(entry)) {
      points.push(entry);
    }
  }
  return points;
}

export function serializeCatalogAsset(
  asset: Asset,
  userListedUnits = 0,
): CatalogAssetItem {
  return {
    id: asset.id,
    slug: asset.slug,
    symbol: asset.symbol,
    name: asset.name,
    category: asset.category as SharedAssetCategory,
    subcategory: asset.subcategory,
    riskLevel: asset.riskLevel as SharedCatalogRiskLevel,
    tagline: asset.tagline,
    subtitle: asset.subtitle,
    imageUrl: asset.imageUrl,
    imageKey: asset.imageKey,
    unitPriceKobo: Number(asset.unitPriceKobo),
    priceSuffix: asset.priceSuffix,
    changePercentBps: asset.changePercentBps,
    insuranceRateBps: asset.insuranceRateBps,
    requiredLandUnits: asset.requiredLandUnits,
    maturityDays: asset.maturityDays,
    cycleValue: asset.cycleValue,
    cycleLabel: asset.cycleLabel,
    returnValue: asset.returnValue,
    returnLabel: asset.returnLabel,
    locationValue: asset.locationValue,
    locationLabel: asset.locationLabel,
    regionTag: asset.regionTag,
    treesPerUnit: asset.treesPerUnit,
    unitAreaSqm: asset.unitAreaSqm,
    supportsRecurringYield: asset.supportsRecurringYield,
    availableUnits: asset.availableUnits,
    userListedUnits,
    isInfiniteSupply: asset.isInfiniteSupply,
    isCoreLaunch: asset.isCoreLaunch,
    sparklinePoints: parseSparklinePoints(asset.sparklinePointsJson),
    priceUpdatedAt: asset.priceUpdatedAt.toISOString(),
  };
}

function serializeAuditItem(
  snapshot: AssetPriceSnapshot,
): AssetPriceAuditItem {
  return {
    id: snapshot.id,
    previousPriceKobo: Number(snapshot.previousPriceKobo),
    updatedPriceKobo: Number(snapshot.updatedPriceKobo),
    reason: snapshot.reason,
    recordedAt: snapshot.recordedAt.toISOString(),
  };
}

@Injectable()
export class AssetsService {
  public constructor(private readonly prismaService: PrismaService) {}

  private buildOrderBy(
    sortOption: AssetsListQueryInput['sort'],
  ): Prisma.AssetOrderByWithRelationInput[] {
    switch (sortOption) {
      case 'price_asc':
        return [{ unitPriceKobo: 'asc' }, { name: 'asc' }];
      case 'price_desc':
        return [{ unitPriceKobo: 'desc' }, { name: 'asc' }];
      case 'change_desc':
        return [{ changePercentBps: 'desc' }, { name: 'asc' }];
      case 'featured':
      default:
        return [{ isCoreLaunch: 'desc' }, { createdAt: 'asc' }];
    }
  }

  private async buildSummary(): Promise<MarketCapApiSummary> {
    const [groupedCounts, coreLaunchCount, marketCapRows] = await Promise.all([
      this.prismaService.asset.groupBy({
        by: ['category'],
        where: { isActive: true },
        _count: { _all: true },
      }),
      this.prismaService.asset.count({
        where: { isActive: true, isCoreLaunch: true },
      }),
      this.prismaService.$queryRaw<
        Array<{ totalMarketCapKobo: bigint | number | string | null }>
      >(Prisma.sql`
        SELECT COALESCE(
          SUM(GREATEST(holding."quantity" - holding."soldQuantity", 0)::bigint * asset."unitPriceKobo"),
          0
        )::bigint AS "totalMarketCapKobo"
        FROM "AssetHolding" holding
        INNER JOIN "Asset" asset ON asset."id" = holding."assetId"
        WHERE holding."status"::text NOT IN ('SOLD', 'DELIVERED')
      `),
    ]);

    const rawMarketCap = marketCapRows[0]?.totalMarketCapKobo ?? 0;
    const totalMarketCapKobo = Number(BigInt(rawMarketCap));

    let livestockCount = 0;
    let cropCount = 0;
    let plantationCount = 0;
    let landCount = 0;

    for (const group of groupedCounts) {
      if (group.category === AssetCategory.LIVESTOCK) {
        livestockCount = group._count._all;
      } else if (group.category === AssetCategory.CROP) {
        cropCount = group._count._all;
      } else if (group.category === AssetCategory.PLANTATION) {
        plantationCount = group._count._all;
      } else if (group.category === AssetCategory.LAND) {
        landCount = group._count._all;
      }
    }

    return {
      totalMarketCapKobo,
      totalActiveAssets:
        livestockCount + cropCount + plantationCount + landCount,
      coreLaunchCount,
      livestockCount,
      cropCount,
      plantationCount,
      landCount,
    };
  }

  public async getUserListedUnitsMap(
    assetIds: string[],
  ): Promise<Map<string, number>> {
    const listedUnitsMap = new Map<string, number>();
    if (assetIds.length === 0) {
      return listedUnitsMap;
    }

    const groupedListings = await this.prismaService.marketListing.groupBy({
      by: ['assetId'],
      where: {
        assetId: { in: assetIds },
        status: {
          in: [
            MarketListingStatus.OPEN,
            MarketListingStatus.PARTIALLY_FILLED,
          ],
        },
      },
      _sum: {
        remainingQuantity: true,
      },
    });

    for (const group of groupedListings) {
      listedUnitsMap.set(group.assetId, group._sum.remainingQuantity ?? 0);
    }

    return listedUnitsMap;
  }

  public async listAssets(
    query: AssetsListQueryInput,
  ): Promise<AssetsListResponse> {
    const trimmedSearch = query.search?.trim();
    const trimmedSubcategory = query.subcategory?.trim();

    const whereClause: Prisma.AssetWhereInput = {
      isActive: true,
      ...(query.category ? { category: query.category } : {}),
      ...(trimmedSubcategory
        ? {
            subcategory: {
              equals: trimmedSubcategory,
              mode: 'insensitive',
            },
          }
        : {}),
      ...(query.riskLevel ? { riskLevel: query.riskLevel } : {}),
      ...(query.coreOnly !== undefined ? { isCoreLaunch: query.coreOnly } : {}),
      ...(trimmedSearch
        ? {
            OR: [
              { name: { contains: trimmedSearch, mode: 'insensitive' } },
              { symbol: { contains: trimmedSearch, mode: 'insensitive' } },
              { slug: { contains: trimmedSearch, mode: 'insensitive' } },
              {
                subcategory: {
                  contains: trimmedSearch,
                  mode: 'insensitive',
                },
              },
            ],
          }
        : {}),
    };

    const skipCount = (query.page - 1) * query.limit;

    const [totalItems, assets, summary] = await Promise.all([
      this.prismaService.asset.count({ where: whereClause }),
      this.prismaService.asset.findMany({
        where: whereClause,
        orderBy: this.buildOrderBy(query.sort),
        skip: skipCount,
        take: query.limit,
      }),
      this.buildSummary(),
    ]);

    const listedUnitsMap = await this.getUserListedUnitsMap(
      assets.map((asset) => asset.id),
    );

    const totalPages = Math.max(1, Math.ceil(totalItems / query.limit));

    return {
      items: assets.map((asset) =>
        serializeCatalogAsset(asset, listedUnitsMap.get(asset.id) ?? 0),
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

  public async getAssetDetail(
    slugOrId: string,
    optionalUserId?: string,
  ): Promise<CatalogAssetDetail> {
    const asset = await this.prismaService.asset.findFirst({
      where: {
        isActive: true,
        OR: [{ slug: slugOrId }, { id: slugOrId }],
      },
      include: {
        priceSnapshots: {
          orderBy: { recordedAt: 'desc' },
          take: 15,
        },
      },
    });

    if (!asset) {
      throw new NotFoundException({
        error: 'ASSET_NOT_FOUND',
        message: 'Agricultural asset not found',
      });
    }

    let userTotalLandUnits: number | null = null;
    let userFreeLandUnits: number | null = null;

    if (optionalUserId) {
      const activeSubscription =
        await this.prismaService.landSubscription.findFirst({
          where: {
            userId: optionalUserId,
            status: SubscriptionStatus.ACTIVE,
            expiresAt: { gt: new Date() },
          },
          orderBy: { createdAt: 'desc' },
          select: {
            totalCapacityUnits: true,
            usedCapacityUnits: true,
          },
        });

      if (activeSubscription) {
        userTotalLandUnits = activeSubscription.totalCapacityUnits;
        userFreeLandUnits = Math.max(
          0,
          activeSubscription.totalCapacityUnits -
            activeSubscription.usedCapacityUnits,
        );
      } else {
        userTotalLandUnits = 0;
        userFreeLandUnits = 0;
      }
    }

    const listedUnitsMap = await this.getUserListedUnitsMap([asset.id]);

    return {
      ...serializeCatalogAsset(asset, listedUnitsMap.get(asset.id) ?? 0),
      description: asset.description,
      earlyExitPolicy: asset.earlyExitPolicy,
      plantableExamples: asset.plantableExamples,
      priceComposition: parsePriceComposition(asset.priceCompositionJson),
      auditTrail: asset.priceSnapshots.map(serializeAuditItem),
      userTotalLandUnits,
      userFreeLandUnits,
    };
  }

  public async updateAssetPrice(
    slugOrId: string,
    input: UpdateAssetPriceInput,
  ): Promise<CatalogAssetDetail> {
    const nextPriceKobo = BigInt(input.unitPriceKobo);

    const updatedAssetId = await this.prismaService.$transaction(
      async (transactionClient) => {
        const asset = await transactionClient.asset.findFirst({
          where: {
            isActive: true,
            OR: [{ slug: slugOrId }, { id: slugOrId }],
          },
        });

        if (!asset) {
          throw new NotFoundException({
            error: 'ASSET_NOT_FOUND',
            message: 'Agricultural asset not found',
          });
        }

        const previousPriceKobo = asset.unitPriceKobo;
        const changePercentBps =
          previousPriceKobo > 0n
            ? Number(
                ((nextPriceKobo - previousPriceKobo) * 10_000n) /
                  previousPriceKobo,
              )
            : 0;

        await transactionClient.asset.update({
          where: { id: asset.id },
          data: {
            unitPriceKobo: nextPriceKobo,
            changePercentBps,
            priceUpdatedAt: new Date(),
          },
        });

        await transactionClient.assetPriceSnapshot.create({
          data: {
            assetId: asset.id,
            previousPriceKobo,
            updatedPriceKobo: nextPriceKobo,
            reason: input.reason.trim(),
          },
        });

        return asset.id;
      },
      INTERACTIVE_TX_OPTIONS,
    );

    return this.getAssetDetail(updatedAssetId);
  }
}

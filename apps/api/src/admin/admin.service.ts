import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  AssetCategory,
  CatalogRiskLevel,
  FarmerVerificationStatus,
  FulfillmentOrderStatus,
  FulfillmentOrderType,
  HoldingStatus,
  KycStatus,
  LedgerTransactionKind,
  LedgerTransactionStatus,
  UserRole,
  type AcceptStaffInviteResponse,
  type AdminAlertItem,
  type AdminAssetItem,
  type AdminAuditLogItem,
  type AdminCategoryBreakdownItem,
  type AdminFulfillmentQueueItem,
  type AdminHoldingRow,
  type AdminListResponse,
  type AdminMonthlyInflowPoint,
  type AdminOperatorItem,
  type AdminOverviewResponse,
  type AdminPriceCompositionSlice,
  type AdminPriceCompositionTone,
  type AdminSystemWalletResponse,
  type AdminUserRow,
  type FarmerApplicationItem,
  type FarmUpdateItem,
  type FarmUpdateMetrics,
  type InviteStaffOperatorResponse,
  type MyFarmerVerificationResponse,
  type StaffInviteItem,
  type StaffInviteStatus,
  type UploadImageResponse,
  type VerifyStaffInviteResponse,
} from '@agrochord/types';
import type {
  AcceptStaffInviteInput,
  AdminListQueryInput,
  AdvanceFulfillmentOrderInput,
  CreateAdminAssetInput,
  CreateFarmUpdateInput,
  CreateStaffOperatorInput,
  InviteStaffOperatorInput,
  ReviewFarmerApplicationInput,
  SubmitFarmerApplicationInput,
  UpdateAdminAssetInput,
  UpdateHoldingStatusInput,
  UpdateUserKycInput,
  UpdateUserRoleInput,
  UpdateUserStatusInput,
  UploadImageInput,
} from '@agrochord/validators';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import type { Prisma } from '@prisma/client';
import { hashPassword } from 'better-auth/crypto';
import type { AuthenticatedUser } from '../auth/auth.types';
import { BetterAuthService } from '../auth/better-auth.service';
import { EmailService } from '../auth/email.service';
import type { ValidatedEnv } from '../config/env.validation';
import { PrismaService } from '../database/prisma.service';

const CATEGORY_LABELS: Readonly<Record<AssetCategory, string>> = {
  [AssetCategory.LIVESTOCK]: 'Livestock',
  [AssetCategory.CROP]: 'Crops',
  [AssetCategory.PLANTATION]: 'Plantations',
  [AssetCategory.LAND]: 'Land',
};

const ACTIVE_HOLDING_STATUSES: HoldingStatus[] = [
  HoldingStatus.ACTIVE_GROWING,
  HoldingStatus.MATURED,
  HoldingStatus.LISTED_FOR_SALE,
  HoldingStatus.PROCESSING_REQUESTED,
  HoldingStatus.DELIVERY_REQUESTED,
];

const PENDING_FULFILLMENT_STATUSES: FulfillmentOrderStatus[] = [
  FulfillmentOrderStatus.REQUESTED,
  FulfillmentOrderStatus.IN_PROGRESS,
  FulfillmentOrderStatus.READY,
];

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

function buildInitials(fullName: string): string {
  const nameParts = fullName
    .trim()
    .split(/\s+/)
    .filter((part) => part.length > 0);
  if (nameParts.length === 0) {
    return 'AG';
  }
  const firstLetter = nameParts[0]?.charAt(0) ?? '';
  const secondLetter =
    nameParts.length > 1
      ? nameParts[nameParts.length - 1]?.charAt(0) ?? ''
      : nameParts[0]?.charAt(1) ?? '';
  return `${firstLetter}${secondLetter}`.toUpperCase();
}

function getFileExtension(mimeType: UploadImageInput['mimeType']): string {
  if (mimeType === 'image/png') {
    return 'png';
  }
  if (mimeType === 'image/webp') {
    return 'webp';
  }
  return 'jpg';
}

function parseMetricsJson(value: unknown): FarmUpdateMetrics | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return null;
  }
  const candidate = value as Record<string, unknown>;
  const metrics: FarmUpdateMetrics = {};
  if (typeof candidate.averageWeightKg === 'number') {
    metrics.averageWeightKg = candidate.averageWeightKg;
  }
  if (typeof candidate.weeklyEggsCount === 'number') {
    metrics.weeklyEggsCount = candidate.weeklyEggsCount;
  }
  if (typeof candidate.layingRatePercent === 'number') {
    metrics.layingRatePercent = candidate.layingRatePercent;
  }
  if (typeof candidate.mortalityPercent === 'number') {
    metrics.mortalityPercent = candidate.mortalityPercent;
  }
  if (typeof candidate.heightCm === 'number') {
    metrics.heightCm = candidate.heightCm;
  }
  if (typeof candidate.notes === 'string') {
    metrics.notes = candidate.notes;
  }
  return Object.keys(metrics).length > 0 ? metrics : null;
}

@Injectable()
export class AdminService {
  private readonly uploadsDir = resolve(process.cwd(), 'uploads');

  public constructor(
    private readonly prismaService: PrismaService,
    private readonly betterAuthService: BetterAuthService,
    private readonly emailService: EmailService,
    private readonly configService: ConfigService<ValidatedEnv, true>,
  ) {}

  private async writeAuditLog(params: {
    actor: AuthenticatedUser;
    action: string;
    targetType: string;
    targetId: string;
    summary: string;
    metadata?: Record<string, unknown>;
  }): Promise<void> {
    await this.prismaService.adminAuditLog.create({
      data: {
        actorUserId: params.actor.id,
        actorRole: params.actor.role,
        action: params.action,
        targetType: params.targetType,
        targetId: params.targetId,
        summary: params.summary,
        ...(params.metadata
          ? { metadata: params.metadata as Prisma.InputJsonValue }
          : {}),
      },
    });
  }

  public async getOverview(
    actorRole: UserRole,
  ): Promise<AdminOverviewResponse> {
    const [
      activeHoldings,
      pendingOrders,
      pendingKycCount,
      pendingKycUsers,
      recentWithdrawals,
      systemWallet,
      recentLogs,
      operatorsRaw,
    ] = await Promise.all([
      this.prismaService.assetHolding.findMany({
        where: { status: { in: ACTIVE_HOLDING_STATUSES } },
        select: {
          quantity: true,
          soldQuantity: true,
          asset: {
            select: {
              category: true,
              unitPriceKobo: true,
            },
          },
        },
      }),
      this.prismaService.fulfillmentOrder.findMany({
        where: { status: { in: PENDING_FULFILLMENT_STATUSES } },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: {
          user: { select: { name: true } },
          holding: {
            select: {
              id: true,
              quantity: true,
              soldQuantity: true,
              asset: { select: { name: true, slug: true } },
            },
          },
        },
      }),
      this.prismaService.user.count({
        where: { kycStatus: KycStatus.PENDING },
      }),
      this.prismaService.user.findMany({
        where: { kycStatus: KycStatus.PENDING },
        orderBy: { updatedAt: 'desc' },
        take: 3,
        select: { id: true, name: true, updatedAt: true },
      }),
      this.prismaService.ledgerTransaction.findMany({
        where: {
          kind: LedgerTransactionKind.WITHDRAWAL,
          status: LedgerTransactionStatus.PENDING,
        },
        orderBy: { createdAt: 'desc' },
        take: 3,
        select: { id: true, netAmountKobo: true, createdAt: true },
      }),
      actorRole === UserRole.ADMIN
        ? this.prismaService.wallet.findUnique({
            where: { accountCode: 'SYSTEM_REVENUE' },
            select: { availableBalanceKobo: true },
          })
        : Promise.resolve(null),
      this.prismaService.adminAuditLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 8,
        include: { actor: { select: { name: true } } },
      }),
      this.prismaService.user.findMany({
        where: { role: { in: [UserRole.FARM_OPS, UserRole.ADMIN] } },
        orderBy: { createdAt: 'asc' },
        take: 12,
        select: {
          id: true,
          name: true,
          email: true,
          phoneNumber: true,
          role: true,
          isActive: true,
        },
      }),
    ]);

    const categoryTotals = new Map<
      AssetCategory,
      { valueKobo: bigint; unitsCount: number }
    >();
    for (const category of Object.values(AssetCategory)) {
      categoryTotals.set(category, { valueKobo: 0n, unitsCount: 0 });
    }

    let totalAumKobo = 0n;
    for (const holding of activeHoldings) {
      const remainingUnits = Math.max(
        0,
        holding.quantity - holding.soldQuantity,
      );
      const holdingValue = BigInt(remainingUnits) * holding.asset.unitPriceKobo;
      totalAumKobo += holdingValue;
      const categoryKey = holding.asset.category as AssetCategory;
      const currentBucket = categoryTotals.get(categoryKey) ?? {
        valueKobo: 0n,
        unitsCount: 0,
      };
      categoryTotals.set(categoryKey, {
        valueKobo: currentBucket.valueKobo + holdingValue,
        unitsCount: currentBucket.unitsCount + remainingUnits,
      });
    }

    const totalAumNumber = Number(totalAumKobo);
    const categoryBreakdown: AdminCategoryBreakdownItem[] = Object.values(
      AssetCategory,
    ).map((category) => {
      const bucket = categoryTotals.get(category) ?? {
        valueKobo: 0n,
        unitsCount: 0,
      };
      const valueNumber = Number(bucket.valueKobo);
      const sharePercent =
        totalAumNumber > 0
          ? Math.round((valueNumber / totalAumNumber) * 100)
          : 0;
      return {
        category,
        label: CATEGORY_LABELS[category],
        valueKobo: valueNumber,
        sharePercent,
        unitsCount: bucket.unitsCount,
      };
    });

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const inflowTransactions =
      await this.prismaService.ledgerTransaction.findMany({
        where: {
          status: LedgerTransactionStatus.SUCCESSFUL,
          kind: LedgerTransactionKind.TOP_UP,
          createdAt: { gte: sixMonthsAgo },
        },
        select: { grossAmountKobo: true, createdAt: true },
      });

    const monthlyBuckets = new Map<string, bigint>();
    const monthKeys: { key: string; label: string }[] = [];
    for (let offset = 5; offset >= 0; offset -= 1) {
      const bucketDate = new Date();
      bucketDate.setDate(1);
      bucketDate.setMonth(bucketDate.getMonth() - offset);
      const monthKey = `${bucketDate.getFullYear()}-${bucketDate.getMonth()}`;
      const monthLabel = bucketDate.toLocaleString('en-US', { month: 'short' });
      monthKeys.push({ key: monthKey, label: monthLabel });
      monthlyBuckets.set(monthKey, 0n);
    }

    for (const tx of inflowTransactions) {
      const monthKey = `${tx.createdAt.getFullYear()}-${tx.createdAt.getMonth()}`;
      const existing = monthlyBuckets.get(monthKey);
      if (existing !== undefined) {
        monthlyBuckets.set(monthKey, existing + tx.grossAmountKobo);
      }
    }

    const monthlyInflowSeries: AdminMonthlyInflowPoint[] = monthKeys.map(
      (entry) => ({
        monthLabel: entry.label,
        amountKobo: Number(monthlyBuckets.get(entry.key) ?? 0n),
      }),
    );

    const currentMonthEntry =
      monthlyInflowSeries[monthlyInflowSeries.length - 1];
    const monthlyInflowKobo = currentMonthEntry?.amountKobo ?? 0;

    const [pendingProcessingCount, pendingDeliveryCount] = await Promise.all([
      this.prismaService.fulfillmentOrder.count({
        where: {
          type: FulfillmentOrderType.PROCESSING,
          status: { in: PENDING_FULFILLMENT_STATUSES },
        },
      }),
      this.prismaService.fulfillmentOrder.count({
        where: {
          type: FulfillmentOrderType.DELIVERY,
          status: { in: PENDING_FULFILLMENT_STATUSES },
        },
      }),
    ]);

    const pendingQueue: AdminFulfillmentQueueItem[] = pendingOrders.map(
      (order) => ({
        id: order.id,
        reference: order.reference,
        holdingId: order.holdingId,
        investorName: order.user.name,
        investorLocation: order.deliveryState ?? 'Nigeria',
        assetName: order.holding.asset.name,
        assetSlug: order.holding.asset.slug,
        quantity: Math.max(
          0,
          order.holding.quantity - order.holding.soldQuantity,
        ),
        type: order.type as FulfillmentOrderType,
        status: order.status as FulfillmentOrderStatus,
        optionLabel: order.optionLabel,
        feePaidKobo: Number(order.feePaidKobo),
        createdAt: order.createdAt.toISOString(),
      }),
    );

    const alerts: AdminAlertItem[] = [
      ...pendingKycUsers.map((pendingUser) => ({
        id: `kyc-${pendingUser.id}`,
        kind: 'kyc' as const,
        title: `KYC pending: ${pendingUser.name}`,
        subtitle: 'Awaiting review',
        createdAt: pendingUser.updatedAt.toISOString(),
      })),
      ...recentWithdrawals.map((withdrawal) => ({
        id: `withdrawal-${withdrawal.id}`,
        kind: 'withdrawal' as const,
        title: `Withdrawal ₦${Math.round(Number(withdrawal.netAmountKobo) / 100).toLocaleString('en-NG')}`,
        subtitle: 'Pending payout',
        createdAt: withdrawal.createdAt.toISOString(),
      })),
      ...pendingOrders.slice(0, 3).map((order) => ({
        id: `order-${order.id}`,
        kind:
          order.type === FulfillmentOrderType.PROCESSING
            ? ('processing' as const)
            : ('delivery' as const),
        title: `${order.type === FulfillmentOrderType.PROCESSING ? 'Processing' : 'Delivery'}: ${order.holding.asset.name}`,
        subtitle: order.user.name,
        createdAt: order.createdAt.toISOString(),
      })),
    ]
      .sort(
        (first, second) =>
          new Date(second.createdAt).getTime() -
          new Date(first.createdAt).getTime(),
      )
      .slice(0, 5);

    const recentActivity: AdminAuditLogItem[] = recentLogs.map((log) => ({
      id: log.id,
      actorName: log.actor.name,
      actorInitials: buildInitials(log.actor.name),
      actorRole: log.actorRole as UserRole,
      action: log.action,
      targetType: log.targetType,
      targetId: log.targetId,
      summary: log.summary,
      createdAt: log.createdAt.toISOString(),
    }));

    const operators: AdminOperatorItem[] = operatorsRaw.map((member) => ({
      id: member.id,
      fullName: member.name,
      initials: buildInitials(member.name),
      email: member.email,
      phoneNumber: member.phoneNumber,
      role: member.role as UserRole,
      isActive: member.isActive,
      locationLabel:
        member.role === UserRole.ADMIN ? 'Lagos HQ' : 'Farm Operations',
    }));

    return {
      totalAumKobo: totalAumNumber,
      systemWalletBalanceKobo:
        actorRole === UserRole.ADMIN
          ? Math.max(0, Number(systemWallet?.availableBalanceKobo ?? 0n))
          : null,
      activeHoldingsCount: activeHoldings.length,
      pendingFulfillmentCount: pendingProcessingCount + pendingDeliveryCount,
      pendingProcessingCount,
      pendingDeliveryCount,
      pendingKycCount,
      monthlyInflowKobo,
      categoryBreakdown,
      monthlyInflowSeries,
      pendingQueue,
      alerts,
      recentActivity,
      operators,
    };
  }

  public async listHoldings(
    query: AdminListQueryInput,
  ): Promise<AdminListResponse<AdminHoldingRow>> {
    const whereClause: Prisma.AssetHoldingWhereInput = {
      ...(query.status ? { status: query.status as HoldingStatus } : {}),
      ...(query.assetId ? { assetId: query.assetId } : {}),
      ...(query.search
        ? {
            OR: [
              {
                user: { name: { contains: query.search, mode: 'insensitive' } },
              },
              {
                user: {
                  email: { contains: query.search, mode: 'insensitive' },
                },
              },
              {
                asset: {
                  name: { contains: query.search, mode: 'insensitive' },
                },
              },
            ],
          }
        : {}),
    };

    const [holdings, total] = await Promise.all([
      this.prismaService.assetHolding.findMany({
        where: whereClause,
        orderBy: { createdAt: 'desc' },
        skip: query.offset,
        take: query.limit,
        include: {
          user: { select: { name: true, email: true } },
          asset: {
            select: {
              id: true,
              slug: true,
              name: true,
              category: true,
              unitPriceKobo: true,
              supportsRecurringYield: true,
            },
          },
          yieldPayouts: { select: { amountKobo: true } },
        },
      }),
      this.prismaService.assetHolding.count({ where: whereClause }),
    ]);

    const items: AdminHoldingRow[] = holdings.map((holding) => {
      const remainingUnits = Math.max(
        0,
        holding.quantity - holding.soldQuantity,
      );
      const totalYieldEarned = holding.yieldPayouts.reduce(
        (sum, payout) => sum + payout.amountKobo,
        0n,
      );
      return {
        id: holding.id,
        userId: holding.userId,
        investorName: holding.user.name,
        investorEmail: holding.user.email,
        assetId: holding.asset.id,
        assetSlug: holding.asset.slug,
        assetName: holding.asset.name,
        category: holding.asset.category as AssetCategory,
        quantity: remainingUnits,
        purchasePriceKobo: Number(holding.purchasePriceKobo),
        currentValueKobo: Number(
          BigInt(remainingUnits) * holding.asset.unitPriceKobo,
        ),
        status: holding.status as HoldingStatus,
        purchasedAt: holding.purchasedAt.toISOString(),
        estimatedMaturityAt: holding.estimatedMaturityAt.toISOString(),
        maturedAt: holding.maturedAt ? holding.maturedAt.toISOString() : null,
        supportsRecurringYield: holding.asset.supportsRecurringYield,
        totalYieldEarnedKobo: Number(totalYieldEarned),
      };
    });

    return { items, total };
  }

  public async updateHoldingStatus(
    holdingId: string,
    payload: UpdateHoldingStatusInput,
    actor: AuthenticatedUser,
  ): Promise<AdminHoldingRow> {
    const existing = await this.prismaService.assetHolding.findUnique({
      where: { id: holdingId },
      include: {
        user: { select: { name: true, email: true } },
        asset: {
          select: {
            id: true,
            slug: true,
            name: true,
            category: true,
            unitPriceKobo: true,
            supportsRecurringYield: true,
          },
        },
        yieldPayouts: { select: { amountKobo: true } },
      },
    });

    if (!existing) {
      throw new NotFoundException({
        error: 'HOLDING_NOT_FOUND',
        message: 'Holding not found',
      });
    }

    const updated = await this.prismaService.assetHolding.update({
      where: { id: holdingId },
      data: {
        status: payload.status,
        ...(payload.status === HoldingStatus.MATURED && !existing.maturedAt
          ? { maturedAt: new Date() }
          : {}),
      },
    });

    await this.writeAuditLog({
      actor,
      action: 'HOLDING_STATUS_UPDATED',
      targetType: 'AssetHolding',
      targetId: holdingId,
      summary: `Updated ${existing.asset.name} holding for ${existing.user.name} to ${payload.status}`,
      metadata: {
        previousStatus: existing.status,
        nextStatus: payload.status,
        notes: payload.notes ?? null,
      },
    });

    const remainingUnits = Math.max(0, updated.quantity - updated.soldQuantity);
    const totalYieldEarned = existing.yieldPayouts.reduce(
      (sum, payout) => sum + payout.amountKobo,
      0n,
    );

    return {
      id: updated.id,
      userId: updated.userId,
      investorName: existing.user.name,
      investorEmail: existing.user.email,
      assetId: existing.asset.id,
      assetSlug: existing.asset.slug,
      assetName: existing.asset.name,
      category: existing.asset.category as AssetCategory,
      quantity: remainingUnits,
      purchasePriceKobo: Number(updated.purchasePriceKobo),
      currentValueKobo: Number(
        BigInt(remainingUnits) * existing.asset.unitPriceKobo,
      ),
      status: updated.status as HoldingStatus,
      purchasedAt: updated.purchasedAt.toISOString(),
      estimatedMaturityAt: updated.estimatedMaturityAt.toISOString(),
      maturedAt: updated.maturedAt ? updated.maturedAt.toISOString() : null,
      supportsRecurringYield: existing.asset.supportsRecurringYield,
      totalYieldEarnedKobo: Number(totalYieldEarned),
    };
  }

  public async listFarmUpdates(
    query: AdminListQueryInput,
  ): Promise<AdminListResponse<FarmUpdateItem>> {
    const whereClause: Prisma.FarmUpdateWhereInput = {
      ...(query.assetId ? { assetId: query.assetId } : {}),
      ...(query.holdingId ? { holdingId: query.holdingId } : {}),
      ...(query.search
        ? {
            OR: [
              { title: { contains: query.search, mode: 'insensitive' } },
              { notes: { contains: query.search, mode: 'insensitive' } },
              {
                asset: {
                  name: { contains: query.search, mode: 'insensitive' },
                },
              },
            ],
          }
        : {}),
    };

    const [updates, total] = await Promise.all([
      this.prismaService.farmUpdate.findMany({
        where: whereClause,
        orderBy: { createdAt: 'desc' },
        skip: query.offset,
        take: query.limit,
        include: {
          asset: { select: { name: true, slug: true } },
          author: { select: { name: true, role: true } },
        },
      }),
      this.prismaService.farmUpdate.count({ where: whereClause }),
    ]);

    const items: FarmUpdateItem[] = updates.map((entry) => ({
      id: entry.id,
      assetId: entry.assetId,
      assetName: entry.asset.name,
      assetSlug: entry.asset.slug,
      holdingId: entry.holdingId,
      authorName: entry.author.name,
      authorInitials: buildInitials(entry.author.name),
      authorRole: entry.author.role as UserRole,
      title: entry.title,
      notes: entry.notes,
      stageLabel: entry.stageLabel,
      imageUrls: entry.imageUrls,
      metrics: parseMetricsJson(entry.metricsJson),
      createdAt: entry.createdAt.toISOString(),
    }));

    return { items, total };
  }

  public async listAssetFarmUpdates(
    slugOrId: string,
  ): Promise<FarmUpdateItem[]> {
    const asset = await this.prismaService.asset.findFirst({
      where: { OR: [{ slug: slugOrId }, { id: slugOrId }] },
      select: { id: true },
    });
    if (!asset) {
      throw new NotFoundException({
        error: 'ASSET_NOT_FOUND',
        message: 'Asset not found',
      });
    }

    const result = await this.listFarmUpdates({
      assetId: asset.id,
      limit: 30,
      offset: 0,
    });
    return result.items;
  }

  public async listHoldingFarmUpdates(
    holdingId: string,
    userId: string,
  ): Promise<FarmUpdateItem[]> {
    const holding = await this.prismaService.assetHolding.findUnique({
      where: { id: holdingId },
      select: { id: true, userId: true, assetId: true },
    });
    if (!holding) {
      throw new NotFoundException({
        error: 'HOLDING_NOT_FOUND',
        message: 'Holding not found',
      });
    }
    if (holding.userId !== userId) {
      throw new ForbiddenException({
        error: 'FORBIDDEN',
        message: 'You do not have access to this holding',
      });
    }

    const updates = await this.prismaService.farmUpdate.findMany({
      where: {
        OR: [{ holdingId: holding.id }, { assetId: holding.assetId, holdingId: null }],
      },
      orderBy: { createdAt: 'desc' },
      take: 30,
      include: {
        asset: { select: { name: true, slug: true } },
        author: { select: { name: true, role: true } },
      },
    });

    return updates.map((entry) => ({
      id: entry.id,
      assetId: entry.assetId,
      assetName: entry.asset.name,
      assetSlug: entry.asset.slug,
      holdingId: entry.holdingId,
      authorName: entry.author.name,
      authorInitials: buildInitials(entry.author.name),
      authorRole: entry.author.role as UserRole,
      title: entry.title,
      notes: entry.notes,
      stageLabel: entry.stageLabel,
      imageUrls: entry.imageUrls,
      metrics: parseMetricsJson(entry.metricsJson),
      createdAt: entry.createdAt.toISOString(),
    }));
  }

  public async createFarmUpdate(
    payload: CreateFarmUpdateInput,
    actor: AuthenticatedUser,
  ): Promise<FarmUpdateItem> {
    const asset = await this.prismaService.asset.findFirst({
      where: { OR: [{ id: payload.assetId }, { slug: payload.assetId }] },
      select: { id: true, name: true, slug: true },
    });
    if (!asset) {
      throw new NotFoundException({
        error: 'ASSET_NOT_FOUND',
        message: 'Asset not found',
      });
    }

    if (payload.holdingId) {
      const holding = await this.prismaService.assetHolding.findUnique({
        where: { id: payload.holdingId },
        select: { id: true },
      });
      if (!holding) {
        throw new NotFoundException({
          error: 'HOLDING_NOT_FOUND',
          message: 'Target holding not found',
        });
      }
    }

    const created = await this.prismaService.farmUpdate.create({
      data: {
        assetId: asset.id,
        holdingId: payload.holdingId ?? null,
        authorUserId: actor.id,
        title: payload.title,
        notes: payload.notes,
        stageLabel: payload.stageLabel,
        imageUrls: payload.imageUrls,
        ...(payload.metrics
          ? { metricsJson: payload.metrics as Prisma.InputJsonValue }
          : {}),
      },
      include: {
        author: { select: { name: true, role: true } },
      },
    });

    await this.writeAuditLog({
      actor,
      action: 'FARM_UPDATE_POSTED',
      targetType: 'FarmUpdate',
      targetId: created.id,
      summary: `Posted farm update "${created.title}" for ${asset.name}`,
      metadata: {
        assetSlug: asset.slug,
        stageLabel: created.stageLabel,
        imagesCount: created.imageUrls.length,
      },
    });

    return {
      id: created.id,
      assetId: asset.id,
      assetName: asset.name,
      assetSlug: asset.slug,
      holdingId: created.holdingId,
      authorName: created.author.name,
      authorInitials: buildInitials(created.author.name),
      authorRole: created.author.role as UserRole,
      title: created.title,
      notes: created.notes,
      stageLabel: created.stageLabel,
      imageUrls: created.imageUrls,
      metrics: parseMetricsJson(created.metricsJson),
      createdAt: created.createdAt.toISOString(),
    };
  }

  public async listFulfillmentOrders(
    query: AdminListQueryInput,
  ): Promise<AdminListResponse<AdminFulfillmentQueueItem>> {
    const whereClause: Prisma.FulfillmentOrderWhereInput = {
      ...(query.status
        ? { status: query.status as FulfillmentOrderStatus }
        : {}),
      ...(query.type ? { type: query.type } : {}),
      ...(query.search
        ? {
            OR: [
              { reference: { contains: query.search, mode: 'insensitive' } },
              {
                user: { name: { contains: query.search, mode: 'insensitive' } },
              },
              {
                holding: {
                  asset: {
                    name: { contains: query.search, mode: 'insensitive' },
                  },
                },
              },
            ],
          }
        : {}),
    };

    const [orders, total] = await Promise.all([
      this.prismaService.fulfillmentOrder.findMany({
        where: whereClause,
        orderBy: { createdAt: 'desc' },
        skip: query.offset,
        take: query.limit,
        include: {
          user: { select: { name: true } },
          holding: {
            select: {
              id: true,
              quantity: true,
              soldQuantity: true,
              asset: { select: { name: true, slug: true } },
            },
          },
        },
      }),
      this.prismaService.fulfillmentOrder.count({ where: whereClause }),
    ]);

    const items: AdminFulfillmentQueueItem[] = orders.map((order) => ({
      id: order.id,
      reference: order.reference,
      holdingId: order.holdingId,
      investorName: order.user.name,
      investorLocation: order.deliveryState ?? 'Nigeria',
      assetName: order.holding.asset.name,
      assetSlug: order.holding.asset.slug,
      quantity: Math.max(
        0,
        order.holding.quantity - order.holding.soldQuantity,
      ),
      type: order.type as FulfillmentOrderType,
      status: order.status as FulfillmentOrderStatus,
      optionLabel: order.optionLabel,
      feePaidKobo: Number(order.feePaidKobo),
      createdAt: order.createdAt.toISOString(),
    }));

    return { items, total };
  }

  public async advanceFulfillmentOrder(
    orderId: string,
    payload: AdvanceFulfillmentOrderInput,
    actor: AuthenticatedUser,
  ): Promise<AdminFulfillmentQueueItem> {
    const existing = await this.prismaService.fulfillmentOrder.findUnique({
      where: { id: orderId },
      include: {
        user: { select: { name: true } },
        holding: {
          select: {
            id: true,
            quantity: true,
            soldQuantity: true,
            asset: { select: { name: true, slug: true } },
          },
        },
      },
    });

    if (!existing) {
      throw new NotFoundException({
        error: 'FULFILLMENT_ORDER_NOT_FOUND',
        message: 'Fulfillment order not found',
      });
    }

    const currentTimeline = Array.isArray(existing.timelineJson)
      ? (existing.timelineJson as Record<string, unknown>[])
      : [];
    const nextTimeline = [
      ...currentTimeline,
      {
        status: payload.status,
        label: payload.status.replace('_', ' '),
        note: payload.notes ?? `Updated by ${actor.name}`,
        updatedAt: new Date().toISOString(),
      },
    ];

    const updated = await this.prismaService.$transaction(async (tx) => {
      const savedOrder = await tx.fulfillmentOrder.update({
        where: { id: orderId },
        data: {
          status: payload.status,
          ...(payload.notes ? { notes: payload.notes } : {}),
          timelineJson: nextTimeline as Prisma.InputJsonValue,
        },
      });

      if (payload.status === FulfillmentOrderStatus.COMPLETED) {
        await tx.assetHolding.update({
          where: { id: existing.holdingId },
          data: { status: HoldingStatus.DELIVERED },
        });
      }

      return savedOrder;
    });

    await this.writeAuditLog({
      actor,
      action: 'FULFILLMENT_ORDER_UPDATED',
      targetType: 'FulfillmentOrder',
      targetId: orderId,
      summary: `Advanced ${existing.reference} (${existing.holding.asset.name}) to ${payload.status}`,
      metadata: {
        previousStatus: existing.status,
        nextStatus: payload.status,
        notes: payload.notes ?? null,
      },
    });

    return {
      id: updated.id,
      reference: updated.reference,
      holdingId: updated.holdingId,
      investorName: existing.user.name,
      investorLocation: updated.deliveryState ?? 'Nigeria',
      assetName: existing.holding.asset.name,
      assetSlug: existing.holding.asset.slug,
      quantity: Math.max(
        0,
        existing.holding.quantity - existing.holding.soldQuantity,
      ),
      type: updated.type as FulfillmentOrderType,
      status: updated.status as FulfillmentOrderStatus,
      optionLabel: updated.optionLabel,
      feePaidKobo: Number(updated.feePaidKobo),
      createdAt: updated.createdAt.toISOString(),
    };
  }

  private parsePriceComposition(raw: unknown): AdminPriceCompositionSlice[] {
    if (!Array.isArray(raw)) {
      return [];
    }
    const validTones: AdminPriceCompositionTone[] = [
      'forest',
      'success',
      'accent',
      'muted',
    ];
    return raw
      .filter(
        (item): item is Record<string, unknown> =>
          typeof item === 'object' && item !== null,
      )
      .map((item, index) => {
        const toneCandidate = item.tone as AdminPriceCompositionTone;
        return {
          id: typeof item.id === 'string' ? item.id : `slice-${index}`,
          label: typeof item.label === 'string' ? item.label : 'Component',
          percentage:
            typeof item.percentage === 'number' && Number.isFinite(item.percentage)
              ? item.percentage
              : 0,
          tone: validTones.includes(toneCandidate) ? toneCandidate : 'forest',
        };
      });
  }

  private serializeAdminAsset(asset: {
    id: string;
    slug: string;
    symbol: string;
    name: string;
    category: string;
    subcategory: string;
    riskLevel: string;
    tagline: string;
    description: string;
    imageKey: string;
    imageUrl: string;
    unitPriceKobo: bigint;
    insuranceRateBps: number;
    requiredLandUnits: number;
    maturityDays: number;
    cycleValue: string;
    returnValue: string;
    locationValue: string;
    supportsRecurringYield: boolean;
    availableUnits: number;
    isInfiniteSupply: boolean;
    isActive: boolean;
    priceCompositionJson: unknown;
    priceUpdatedAt: Date;
  }): AdminAssetItem {
    return {
      id: asset.id,
      slug: asset.slug,
      symbol: asset.symbol,
      name: asset.name,
      category: asset.category as AssetCategory,
      subcategory: asset.subcategory,
      riskLevel: asset.riskLevel as CatalogRiskLevel,
      tagline: asset.tagline,
      description: asset.description,
      imageKey: asset.imageKey,
      imageUrl: asset.imageUrl,
      unitPriceKobo: Number(asset.unitPriceKobo),
      insuranceRateBps: asset.insuranceRateBps,
      requiredLandUnits: asset.requiredLandUnits,
      maturityDays: asset.maturityDays,
      cycleValue: asset.cycleValue,
      returnValue: asset.returnValue,
      locationValue: asset.locationValue,
      supportsRecurringYield: asset.supportsRecurringYield,
      availableUnits: asset.availableUnits,
      isInfiniteSupply: asset.isInfiniteSupply,
      isActive: asset.isActive,
      priceComposition: this.parsePriceComposition(asset.priceCompositionJson),
      priceUpdatedAt: asset.priceUpdatedAt.toISOString(),
    };
  }

  public async listAssets(): Promise<AdminAssetItem[]> {
    const assets = await this.prismaService.asset.findMany({
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    });
    return assets.map((asset) => this.serializeAdminAsset(asset));
  }

  public async createAsset(
    payload: CreateAdminAssetInput,
    actor: AuthenticatedUser,
  ): Promise<AdminAssetItem> {
    const duplicate = await this.prismaService.asset.findFirst({
      where: { OR: [{ slug: payload.slug }, { symbol: payload.symbol }] },
      select: { id: true },
    });
    if (duplicate) {
      throw new ConflictException({
        error: 'ASSET_EXISTS',
        message: 'An asset with this slug or symbol already exists',
      });
    }

    const created = await this.prismaService.asset.create({
      data: {
        slug: payload.slug,
        symbol: payload.symbol,
        name: payload.name,
        category: payload.category,
        subcategory: payload.subcategory,
        riskLevel: payload.riskLevel,
        tagline: payload.tagline,
        description: payload.description,
        imageKey: payload.imageKey,
        imageUrl: payload.imageUrl ?? `/assets/${payload.imageKey}.jpg`,
        unitPriceKobo: BigInt(payload.unitPriceKobo),
        insuranceRateBps: payload.insuranceRateBps,
        requiredLandUnits: payload.requiredLandUnits,
        maturityDays: payload.maturityDays,
        cycleValue: payload.cycleValue,
        returnValue: payload.returnValue,
        locationValue: payload.locationValue,
        supportsRecurringYield: payload.supportsRecurringYield,
        availableUnits: payload.availableUnits,
        isInfiniteSupply: payload.isInfiniteSupply,
        ...(payload.priceComposition
          ? {
              priceCompositionJson:
                payload.priceComposition as Prisma.InputJsonValue,
            }
          : {}),
        isActive: true,
      },
    });

    await this.writeAuditLog({
      actor,
      action: 'ASSET_CREATED',
      targetType: 'Asset',
      targetId: created.id,
      summary: `Created new market asset ${created.name} (${created.symbol})`,
    });

    return this.serializeAdminAsset(created);
  }

  public async updateAsset(
    assetId: string,
    payload: UpdateAdminAssetInput,
    actor: AuthenticatedUser,
  ): Promise<AdminAssetItem> {
    const existing = await this.prismaService.asset.findFirst({
      where: { OR: [{ id: assetId }, { slug: assetId }] },
    });
    if (!existing) {
      throw new NotFoundException({
        error: 'ASSET_NOT_FOUND',
        message: 'Asset not found',
      });
    }

    const updated = await this.prismaService.asset.update({
      where: { id: existing.id },
      data: {
        ...(payload.name !== undefined ? { name: payload.name } : {}),
        ...(payload.subcategory !== undefined
          ? { subcategory: payload.subcategory }
          : {}),
        ...(payload.riskLevel !== undefined
          ? { riskLevel: payload.riskLevel }
          : {}),
        ...(payload.tagline !== undefined ? { tagline: payload.tagline } : {}),
        ...(payload.description !== undefined
          ? { description: payload.description }
          : {}),
        ...(payload.imageKey !== undefined
          ? { imageKey: payload.imageKey }
          : {}),
        ...(payload.imageUrl !== undefined
          ? { imageUrl: payload.imageUrl }
          : {}),
        ...(payload.unitPriceKobo !== undefined
          ? {
              unitPriceKobo: BigInt(payload.unitPriceKobo),
              priceUpdatedAt: new Date(),
            }
          : {}),
        ...(payload.insuranceRateBps !== undefined
          ? { insuranceRateBps: payload.insuranceRateBps }
          : {}),
        ...(payload.requiredLandUnits !== undefined
          ? { requiredLandUnits: payload.requiredLandUnits }
          : {}),
        ...(payload.maturityDays !== undefined
          ? { maturityDays: payload.maturityDays }
          : {}),
        ...(payload.cycleValue !== undefined
          ? { cycleValue: payload.cycleValue }
          : {}),
        ...(payload.returnValue !== undefined
          ? { returnValue: payload.returnValue }
          : {}),
        ...(payload.locationValue !== undefined
          ? { locationValue: payload.locationValue }
          : {}),
        ...(payload.supportsRecurringYield !== undefined
          ? { supportsRecurringYield: payload.supportsRecurringYield }
          : {}),
        ...(payload.availableUnits !== undefined
          ? { availableUnits: payload.availableUnits }
          : {}),
        ...(payload.isActive !== undefined
          ? { isActive: payload.isActive }
          : {}),
        ...(payload.isInfiniteSupply !== undefined
          ? { isInfiniteSupply: payload.isInfiniteSupply }
          : {}),
        ...(payload.priceComposition !== undefined
          ? {
              priceCompositionJson:
                payload.priceComposition as Prisma.InputJsonValue,
            }
          : {}),
      },
    });

    await this.writeAuditLog({
      actor,
      action: 'ASSET_UPDATED',
      targetType: 'Asset',
      targetId: updated.id,
      summary: `Updated asset settings for ${updated.name}`,
    });

    return this.serializeAdminAsset(updated);
  }

  public async listUsers(
    query: AdminListQueryInput,
  ): Promise<AdminListResponse<AdminUserRow>> {
    const whereClause: Prisma.UserWhereInput = {
      ...(query.role ? { role: query.role } : {}),
      ...(query.status ? { kycStatus: query.status as KycStatus } : {}),
      ...(query.search
        ? {
            OR: [
              { name: { contains: query.search, mode: 'insensitive' } },
              { email: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [users, total] = await Promise.all([
      this.prismaService.user.findMany({
        where: whereClause,
        orderBy: { createdAt: 'desc' },
        skip: query.offset,
        take: query.limit,
        include: {
          wallet: { select: { availableBalanceKobo: true } },
          _count: { select: { holdings: true } },
        },
      }),
      this.prismaService.user.count({ where: whereClause }),
    ]);

    const items: AdminUserRow[] = users.map((member) => ({
      id: member.id,
      fullName: member.name,
      email: member.email,
      phoneNumber: member.phoneNumber,
      role: member.role as UserRole,
      kycStatus: member.kycStatus as KycStatus,
      farmerVerificationStatus:
        member.farmerVerificationStatus as FarmerVerificationStatus,
      isActive: member.isActive,
      walletBalanceKobo: Number(member.wallet?.availableBalanceKobo ?? 0n),
      holdingsCount: member._count.holdings,
      createdAt: member.createdAt.toISOString(),
    }));

    return { items, total };
  }

  public async updateUserKyc(
    userId: string,
    payload: UpdateUserKycInput,
    actor: AuthenticatedUser,
  ): Promise<AdminUserRow> {
    const existing = await this.prismaService.user.findUnique({
      where: { id: userId },
      include: {
        wallet: { select: { availableBalanceKobo: true } },
        _count: { select: { holdings: true } },
      },
    });
    if (!existing) {
      throw new NotFoundException({
        error: 'USER_NOT_FOUND',
        message: 'User not found',
      });
    }

    const updated = await this.prismaService.user.update({
      where: { id: userId },
      data: { kycStatus: payload.kycStatus },
    });

    await this.writeAuditLog({
      actor,
      action: 'USER_KYC_UPDATED',
      targetType: 'User',
      targetId: userId,
      summary: `Set KYC status for ${updated.name} to ${payload.kycStatus}`,
      metadata: { notes: payload.notes ?? null },
    });

    return {
      id: updated.id,
      fullName: updated.name,
      email: updated.email,
      phoneNumber: updated.phoneNumber,
      role: updated.role as UserRole,
      kycStatus: updated.kycStatus as KycStatus,
      farmerVerificationStatus:
        updated.farmerVerificationStatus as FarmerVerificationStatus,
      isActive: updated.isActive,
      walletBalanceKobo: Number(existing.wallet?.availableBalanceKobo ?? 0n),
      holdingsCount: existing._count.holdings,
      createdAt: updated.createdAt.toISOString(),
    };
  }

  public async updateUserRole(
    userId: string,
    payload: UpdateUserRoleInput,
    actor: AuthenticatedUser,
  ): Promise<AdminUserRow> {
    const existing = await this.prismaService.user.findUnique({
      where: { id: userId },
      include: {
        wallet: { select: { availableBalanceKobo: true } },
        _count: { select: { holdings: true } },
      },
    });
    if (!existing) {
      throw new NotFoundException({
        error: 'USER_NOT_FOUND',
        message: 'User not found',
      });
    }

    const updated = await this.prismaService.user.update({
      where: { id: userId },
      data: { role: payload.role },
    });

    await this.writeAuditLog({
      actor,
      action: 'USER_ROLE_UPDATED',
      targetType: 'User',
      targetId: userId,
      summary: `Changed role for ${updated.name} from ${existing.role} to ${payload.role}`,
    });

    return {
      id: updated.id,
      fullName: updated.name,
      email: updated.email,
      phoneNumber: updated.phoneNumber,
      role: updated.role as UserRole,
      kycStatus: updated.kycStatus as KycStatus,
      farmerVerificationStatus:
        updated.farmerVerificationStatus as FarmerVerificationStatus,
      isActive: updated.isActive,
      walletBalanceKobo: Number(existing.wallet?.availableBalanceKobo ?? 0n),
      holdingsCount: existing._count.holdings,
      createdAt: updated.createdAt.toISOString(),
    };
  }

  public async updateUserStatus(
    userId: string,
    payload: UpdateUserStatusInput,
    actor: AuthenticatedUser,
  ): Promise<AdminUserRow> {
    const existing = await this.prismaService.user.findUnique({
      where: { id: userId },
      include: {
        wallet: { select: { availableBalanceKobo: true } },
        _count: { select: { holdings: true } },
      },
    });
    if (!existing) {
      throw new NotFoundException({
        error: 'USER_NOT_FOUND',
        message: 'User not found',
      });
    }

    const updated = await this.prismaService.user.update({
      where: { id: userId },
      data: { isActive: payload.isActive },
    });

    await this.writeAuditLog({
      actor,
      action: payload.isActive ? 'USER_ACTIVATED' : 'USER_SUSPENDED',
      targetType: 'User',
      targetId: userId,
      summary: `${payload.isActive ? 'Activated' : 'Suspended'} account for ${updated.name}`,
    });

    return {
      id: updated.id,
      fullName: updated.name,
      email: updated.email,
      phoneNumber: updated.phoneNumber,
      role: updated.role as UserRole,
      kycStatus: updated.kycStatus as KycStatus,
      farmerVerificationStatus:
        updated.farmerVerificationStatus as FarmerVerificationStatus,
      isActive: updated.isActive,
      walletBalanceKobo: Number(existing.wallet?.availableBalanceKobo ?? 0n),
      holdingsCount: existing._count.holdings,
      createdAt: updated.createdAt.toISOString(),
    };
  }

  public async createStaffOperator(
    payload: CreateStaffOperatorInput,
    actor: AuthenticatedUser,
  ): Promise<AdminOperatorItem> {
    const normalizedEmail = payload.email.toLowerCase();
    const existing = await this.prismaService.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true },
    });
    if (existing) {
      throw new ConflictException({
        error: 'EMAIL_EXISTS',
        message: 'A user with this email already exists',
      });
    }

    const signUpResult = await this.betterAuthService.auth.api.signUpEmail({
      body: {
        name: payload.name,
        email: normalizedEmail,
        password: payload.password,
      },
    });

    const createdUserId = signUpResult.user.id;
    const promoted = await this.prismaService.user.update({
      where: { id: createdUserId },
      data: {
        role: payload.role,
        emailVerified: true,
        phoneNumber: payload.phoneNumber ?? null,
      },
    });

    await this.writeAuditLog({
      actor,
      action: 'STAFF_CREATED',
      targetType: 'User',
      targetId: promoted.id,
      summary: `Added ${payload.role} operator ${promoted.name} (${promoted.email})`,
    });

    return {
      id: promoted.id,
      fullName: promoted.name,
      initials: buildInitials(promoted.name),
      email: promoted.email,
      phoneNumber: promoted.phoneNumber,
      role: promoted.role as UserRole,
      isActive: promoted.isActive,
      locationLabel:
        promoted.role === UserRole.ADMIN ? 'Lagos HQ' : 'Farm Operations',
    };
  }

  public async getSystemWallet(): Promise<AdminSystemWalletResponse> {
    const systemWallet = await this.prismaService.wallet.findUnique({
      where: { accountCode: 'SYSTEM_REVENUE' },
    });

    if (!systemWallet) {
      return {
        accountCode: 'SYSTEM_REVENUE',
        availableBalanceKobo: 0,
        lockedBalanceKobo: 0,
        recentTransactions: [],
      };
    }

    const entries = await this.prismaService.ledgerEntry.findMany({
      where: { walletId: systemWallet.id },
      orderBy: { createdAt: 'desc' },
      take: 30,
      include: {
        transaction: true,
      },
    });

    return {
      accountCode: systemWallet.accountCode ?? 'AGROCHORD_SYSTEM',
      availableBalanceKobo: Number(systemWallet.availableBalanceKobo),
      lockedBalanceKobo: Number(systemWallet.lockedBalanceKobo),
      recentTransactions: entries.map((entry) => ({
        id: entry.transaction.id,
        reference: entry.transaction.reference,
        kind: entry.transaction.kind as LedgerTransactionKind,
        status: entry.transaction.status as LedgerTransactionStatus,
        title: entry.transaction.title,
        description: entry.transaction.description,
        grossAmountKobo: Number(entry.transaction.grossAmountKobo),
        feeKobo: Number(entry.transaction.feeKobo),
        netAmountKobo: Number(entry.transaction.netAmountKobo),
        assetLabel: entry.transaction.assetLabel,
        createdAt: entry.transaction.createdAt.toISOString(),
      })),
    };
  }

  public async listAuditLogs(
    query: AdminListQueryInput,
  ): Promise<AdminListResponse<AdminAuditLogItem>> {
    const whereClause: Prisma.AdminAuditLogWhereInput = query.search
      ? {
          OR: [
            { summary: { contains: query.search, mode: 'insensitive' } },
            { action: { contains: query.search, mode: 'insensitive' } },
            {
              actor: { name: { contains: query.search, mode: 'insensitive' } },
            },
          ],
        }
      : {};

    const [logs, total] = await Promise.all([
      this.prismaService.adminAuditLog.findMany({
        where: whereClause,
        orderBy: { createdAt: 'desc' },
        skip: query.offset,
        take: query.limit,
        include: { actor: { select: { name: true } } },
      }),
      this.prismaService.adminAuditLog.count({ where: whereClause }),
    ]);

    return {
      total,
      items: logs.map((log) => ({
        id: log.id,
        actorName: log.actor.name,
        actorInitials: buildInitials(log.actor.name),
        actorRole: log.actorRole as UserRole,
        action: log.action,
        targetType: log.targetType,
        targetId: log.targetId,
        summary: log.summary,
        createdAt: log.createdAt.toISOString(),
      })),
    };
  }

  public async uploadImage(
    payload: UploadImageInput,
    actor: AuthenticatedUser,
  ): Promise<UploadImageResponse> {
    const base64Clean = payload.dataBase64.replace(
      /^data:image\/(jpeg|png|webp);base64,/,
      '',
    );
    const decodedBuffer = Buffer.from(base64Clean, 'base64');

    if (decodedBuffer.byteLength === 0) {
      throw new BadRequestException({
        error: 'INVALID_IMAGE',
        message: 'Uploaded image payload is empty',
      });
    }
    if (decodedBuffer.byteLength > MAX_UPLOAD_BYTES) {
      throw new BadRequestException({
        error: 'IMAGE_TOO_LARGE',
        message: 'Image must be 5MB or smaller',
      });
    }

    await mkdir(this.uploadsDir, { recursive: true });
    const extension = getFileExtension(payload.mimeType);
    const filename = `${randomUUID()}.${extension}`;
    const destinationPath = join(this.uploadsDir, filename);
    await writeFile(destinationPath, decodedBuffer);

    await this.writeAuditLog({
      actor,
      action: 'IMAGE_UPLOADED',
      targetType: 'Media',
      targetId: filename,
      summary: `Uploaded image ${payload.filename} (${Math.round(decodedBuffer.byteLength / 1024)} KB)`,
    });

    return {
      url: `/uploads/${filename}`,
      filename,
      mimeType: payload.mimeType,
      sizeBytes: decodedBuffer.byteLength,
    };
  }

  private hashInviteToken(rawToken: string): string {
    return createHash('sha256').update(rawToken).digest('hex');
  }

  private computeInviteStatus(invite: {
    acceptedAt: Date | null;
    revokedAt: Date | null;
    expiresAt: Date;
  }): StaffInviteStatus {
    if (invite.acceptedAt) {
      return 'ACCEPTED';
    }
    if (invite.revokedAt) {
      return 'REVOKED';
    }
    if (invite.expiresAt.getTime() < Date.now()) {
      return 'EXPIRED';
    }
    return 'PENDING';
  }

  public async listStaffInvites(): Promise<StaffInviteItem[]> {
    const invites = await this.prismaService.staffInvite.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        invitedBy: { select: { name: true } },
      },
    });

    return invites.map((invite) => ({
      id: invite.id,
      email: invite.email,
      name: invite.name,
      role: invite.role as UserRole,
      invitedByName: invite.invitedBy.name,
      status: this.computeInviteStatus(invite),
      expiresAt: invite.expiresAt.toISOString(),
      acceptedAt: invite.acceptedAt ? invite.acceptedAt.toISOString() : null,
      createdAt: invite.createdAt.toISOString(),
    }));
  }

  public async inviteStaffOperator(
    payload: InviteStaffOperatorInput,
    actor: AuthenticatedUser,
  ): Promise<InviteStaffOperatorResponse> {
    const normalizedEmail = payload.email.toLowerCase();

    await this.prismaService.staffInvite.updateMany({
      where: {
        email: normalizedEmail,
        acceptedAt: null,
        revokedAt: null,
      },
      data: { revokedAt: new Date() },
    });

    const rawToken = randomBytes(32).toString('hex');
    const tokenHash = this.hashInviteToken(rawToken);
    const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000);

    const created = await this.prismaService.staffInvite.create({
      data: {
        email: normalizedEmail,
        name: payload.name.trim(),
        role: payload.role,
        tokenHash,
        invitedByUserId: actor.id,
        expiresAt,
      },
      include: {
        invitedBy: { select: { name: true } },
      },
    });

    const adminAppUrl = this.configService
      .get('ADMIN_APP_URL', { infer: true })
      .replace(/\/+$/, '');
    const inviteUrl = `${adminAppUrl}/#/accept-invite?token=${rawToken}`;
    const roleLabel =
      payload.role === UserRole.ADMIN ? 'Main Admin' : 'Farm Ops';

    await this.emailService.sendStaffInviteEmail({
      email: normalizedEmail,
      recipientName: created.name,
      inviterName: actor.name,
      roleLabel,
      inviteUrl,
    });

    await this.writeAuditLog({
      actor,
      action: 'STAFF_INVITED',
      targetType: 'StaffInvite',
      targetId: created.id,
      summary: `Invited ${created.name} (${normalizedEmail}) as ${roleLabel}`,
    });

    return {
      inviteUrl,
      invite: {
        id: created.id,
        email: created.email,
        name: created.name,
        role: created.role as UserRole,
        invitedByName: created.invitedBy.name,
        status: 'PENDING',
        expiresAt: created.expiresAt.toISOString(),
        acceptedAt: null,
        createdAt: created.createdAt.toISOString(),
      },
    };
  }

  public async revokeStaffInvite(
    inviteId: string,
    actor: AuthenticatedUser,
  ): Promise<StaffInviteItem> {
    const existing = await this.prismaService.staffInvite.findUnique({
      where: { id: inviteId },
      include: { invitedBy: { select: { name: true } } },
    });
    if (!existing) {
      throw new NotFoundException({
        error: 'INVITE_NOT_FOUND',
        message: 'Invite not found',
      });
    }

    const updated = await this.prismaService.staffInvite.update({
      where: { id: inviteId },
      data: { revokedAt: new Date() },
      include: { invitedBy: { select: { name: true } } },
    });

    await this.writeAuditLog({
      actor,
      action: 'STAFF_INVITE_REVOKED',
      targetType: 'StaffInvite',
      targetId: inviteId,
      summary: `Revoked invite for ${updated.email}`,
    });

    return {
      id: updated.id,
      email: updated.email,
      name: updated.name,
      role: updated.role as UserRole,
      invitedByName: updated.invitedBy.name,
      status: this.computeInviteStatus(updated),
      expiresAt: updated.expiresAt.toISOString(),
      acceptedAt: updated.acceptedAt ? updated.acceptedAt.toISOString() : null,
      createdAt: updated.createdAt.toISOString(),
    };
  }

  public async verifyStaffInvite(
    rawToken: string,
  ): Promise<VerifyStaffInviteResponse> {
    if (!rawToken || rawToken.trim().length < 16) {
      throw new BadRequestException({
        error: 'INVALID_INVITE_TOKEN',
        message: 'Invalid invitation link',
      });
    }

    const tokenHash = this.hashInviteToken(rawToken.trim());
    const invite = await this.prismaService.staffInvite.findUnique({
      where: { tokenHash },
    });

    if (!invite) {
      throw new NotFoundException({
        error: 'INVITE_NOT_FOUND',
        message: 'This invitation link is invalid',
      });
    }

    const status = this.computeInviteStatus(invite);
    if (status === 'ACCEPTED') {
      throw new BadRequestException({
        error: 'INVITE_ALREADY_ACCEPTED',
        message: 'This invitation has already been accepted',
      });
    }
    if (status === 'REVOKED') {
      throw new BadRequestException({
        error: 'INVITE_REVOKED',
        message: 'This invitation has been revoked by an admin',
      });
    }
    if (status === 'EXPIRED') {
      throw new BadRequestException({
        error: 'INVITE_EXPIRED',
        message: 'This invitation has expired. Ask your admin to resend it',
      });
    }

    return {
      valid: true,
      email: invite.email,
      name: invite.name,
      role: invite.role as UserRole,
      expiresAt: invite.expiresAt.toISOString(),
    };
  }

  public async acceptStaffInvite(
    payload: AcceptStaffInviteInput,
  ): Promise<AcceptStaffInviteResponse> {
    const tokenHash = this.hashInviteToken(payload.token.trim());
    const invite = await this.prismaService.staffInvite.findUnique({
      where: { tokenHash },
    });

    if (!invite) {
      throw new NotFoundException({
        error: 'INVITE_NOT_FOUND',
        message: 'This invitation link is invalid',
      });
    }

    const status = this.computeInviteStatus(invite);
    if (status !== 'PENDING') {
      throw new BadRequestException({
        error: `INVITE_${status}`,
        message:
          status === 'EXPIRED'
            ? 'This invitation has expired'
            : status === 'REVOKED'
              ? 'This invitation has been revoked'
              : 'This invitation has already been accepted',
      });
    }

    const passwordHash = await hashPassword(payload.password);
    const existingUser = await this.prismaService.user.findUnique({
      where: { email: invite.email },
      include: { accounts: true },
    });

    const staffUser = await this.prismaService.$transaction(async (tx) => {
      const userRecord = existingUser
        ? await tx.user.update({
            where: { id: existingUser.id },
            data: {
              name: invite.name,
              role: invite.role,
              emailVerified: true,
              isActive: true,
              ...(payload.phoneNumber
                ? { phoneNumber: payload.phoneNumber }
                : {}),
            },
          })
        : await tx.user.create({
            data: {
              email: invite.email,
              name: invite.name,
              firstName: invite.name.split(/\s+/)[0] ?? invite.name,
              lastName: invite.name.split(/\s+/).slice(1).join(' '),
              role: invite.role,
              emailVerified: true,
              isActive: true,
              phoneNumber: payload.phoneNumber ?? null,
            },
          });

      const credentialAccount = existingUser?.accounts.find(
        (account) => account.providerId === 'credential',
      );
      if (credentialAccount) {
        await tx.account.update({
          where: { id: credentialAccount.id },
          data: { password: passwordHash },
        });
      } else {
        await tx.account.create({
          data: {
            id: `cred-${userRecord.id}`,
            accountId: userRecord.id,
            providerId: 'credential',
            userId: userRecord.id,
            password: passwordHash,
          },
        });
      }

      await tx.wallet.upsert({
        where: { userId: userRecord.id },
        update: {},
        create: {
          userId: userRecord.id,
          currency: 'NGN',
          availableBalanceKobo: 0n,
          lockedBalanceKobo: 0n,
        },
      });

      await tx.staffInvite.update({
        where: { id: invite.id },
        data: { acceptedAt: new Date() },
      });

      await tx.adminAuditLog.create({
        data: {
          actorUserId: userRecord.id,
          actorRole: invite.role,
          action: 'STAFF_INVITE_ACCEPTED',
          targetType: 'StaffInvite',
          targetId: invite.id,
          summary: `${userRecord.name} accepted invite as ${invite.role}`,
        },
      });

      return userRecord;
    });

    return {
      email: staffUser.email,
      name: staffUser.name,
      role: staffUser.role as UserRole,
    };
  }

  private serializeFarmerApplication(application: {
    id: string;
    userId: string;
    fullName: string;
    phoneNumber: string;
    idNumber: string;
    stateName: string;
    townOrVillage: string;
    farmSize: string;
    selectedCrops: string[];
    photoUrls: string[];
    status: string;
    rejectionReason: string | null;
    reviewedAt: Date | null;
    createdAt: Date;
    applicant: { email: string };
    reviewedBy: { name: string } | null;
  }): FarmerApplicationItem {
    return {
      id: application.id,
      userId: application.userId,
      userEmail: application.applicant.email,
      fullName: application.fullName,
      phoneNumber: application.phoneNumber,
      idNumber: application.idNumber,
      stateName: application.stateName,
      townOrVillage: application.townOrVillage,
      farmSize: application.farmSize,
      selectedCrops: application.selectedCrops,
      photoUrls: application.photoUrls,
      status: application.status as FarmerVerificationStatus,
      rejectionReason: application.rejectionReason,
      reviewedByName: application.reviewedBy?.name ?? null,
      reviewedAt: application.reviewedAt
        ? application.reviewedAt.toISOString()
        : null,
      createdAt: application.createdAt.toISOString(),
    };
  }

  public async getMyFarmerVerification(
    userId: string,
  ): Promise<MyFarmerVerificationResponse> {
    const userRecord = await this.prismaService.user.findUnique({
      where: { id: userId },
      select: { farmerVerificationStatus: true },
    });
    if (!userRecord) {
      throw new NotFoundException({
        error: 'USER_NOT_FOUND',
        message: 'User not found',
      });
    }

    const latest = await this.prismaService.farmerApplication.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        applicant: { select: { email: true } },
        reviewedBy: { select: { name: true } },
      },
    });

    return {
      status: userRecord.farmerVerificationStatus as FarmerVerificationStatus,
      latestApplication: latest
        ? this.serializeFarmerApplication(latest)
        : null,
    };
  }

  public async submitFarmerApplication(
    userId: string,
    payload: SubmitFarmerApplicationInput,
  ): Promise<MyFarmerVerificationResponse> {
    const userRecord = await this.prismaService.user.findUnique({
      where: { id: userId },
      select: { id: true, farmerVerificationStatus: true },
    });
    if (!userRecord) {
      throw new NotFoundException({
        error: 'USER_NOT_FOUND',
        message: 'User not found',
      });
    }
    if (
      userRecord.farmerVerificationStatus === FarmerVerificationStatus.VERIFIED
    ) {
      throw new ConflictException({
        error: 'ALREADY_VERIFIED_FARMER',
        message: 'Your account is already a Verified Farmer',
      });
    }
    if (
      userRecord.farmerVerificationStatus === FarmerVerificationStatus.PENDING
    ) {
      throw new ConflictException({
        error: 'APPLICATION_ALREADY_PENDING',
        message: 'You already have a farmer verification application under review',
      });
    }

    const created = await this.prismaService.$transaction(async (tx) => {
      const application = await tx.farmerApplication.create({
        data: {
          userId,
          fullName: payload.fullName.trim(),
          phoneNumber: payload.phoneNumber.trim(),
          idNumber: payload.idNumber.trim(),
          stateName: payload.stateName.trim(),
          townOrVillage: payload.townOrVillage.trim(),
          farmSize: payload.farmSize.trim(),
          selectedCrops: payload.selectedCrops,
          photoUrls: payload.photoUrls,
          status: FarmerVerificationStatus.PENDING,
        },
        include: {
          applicant: { select: { email: true } },
          reviewedBy: { select: { name: true } },
        },
      });

      await tx.user.update({
        where: { id: userId },
        data: { farmerVerificationStatus: FarmerVerificationStatus.PENDING },
      });

      return application;
    });

    return {
      status: FarmerVerificationStatus.PENDING,
      latestApplication: this.serializeFarmerApplication(created),
    };
  }

  public async listFarmerApplications(
    query: AdminListQueryInput,
  ): Promise<AdminListResponse<FarmerApplicationItem>> {
    const whereClause: Prisma.FarmerApplicationWhereInput = {
      ...(query.status
        ? { status: query.status as FarmerVerificationStatus }
        : {}),
      ...(query.search
        ? {
            OR: [
              { fullName: { contains: query.search, mode: 'insensitive' } },
              { stateName: { contains: query.search, mode: 'insensitive' } },
              {
                applicant: {
                  email: { contains: query.search, mode: 'insensitive' },
                },
              },
            ],
          }
        : {}),
    };

    const [applications, total] = await Promise.all([
      this.prismaService.farmerApplication.findMany({
        where: whereClause,
        orderBy: { createdAt: 'desc' },
        skip: query.offset,
        take: query.limit,
        include: {
          applicant: { select: { email: true } },
          reviewedBy: { select: { name: true } },
        },
      }),
      this.prismaService.farmerApplication.count({ where: whereClause }),
    ]);

    return {
      total,
      items: applications.map((entry) =>
        this.serializeFarmerApplication(entry),
      ),
    };
  }

  public async reviewFarmerApplication(
    applicationId: string,
    payload: ReviewFarmerApplicationInput,
    actor: AuthenticatedUser,
  ): Promise<FarmerApplicationItem> {
    const existing = await this.prismaService.farmerApplication.findUnique({
      where: { id: applicationId },
    });
    if (!existing) {
      throw new NotFoundException({
        error: 'APPLICATION_NOT_FOUND',
        message: 'Farmer application not found',
      });
    }

    const nextStatus =
      payload.decision === 'APPROVE'
        ? FarmerVerificationStatus.VERIFIED
        : FarmerVerificationStatus.REJECTED;

    const updated = await this.prismaService.$transaction(async (tx) => {
      const application = await tx.farmerApplication.update({
        where: { id: applicationId },
        data: {
          status: nextStatus,
          rejectionReason:
            payload.decision === 'REJECT'
              ? (payload.rejectionReason?.trim() ?? null)
              : null,
          reviewedByUserId: actor.id,
          reviewedAt: new Date(),
        },
        include: {
          applicant: { select: { email: true } },
          reviewedBy: { select: { name: true } },
        },
      });

      await tx.user.update({
        where: { id: existing.userId },
        data: { farmerVerificationStatus: nextStatus },
      });

      return application;
    });

    await this.writeAuditLog({
      actor,
      action:
        payload.decision === 'APPROVE'
          ? 'FARMER_APPLICATION_APPROVED'
          : 'FARMER_APPLICATION_REJECTED',
      targetType: 'FarmerApplication',
      targetId: applicationId,
      summary: `${payload.decision === 'APPROVE' ? 'Approved' : 'Rejected'} Verified Farmer application for ${updated.fullName}`,
      metadata:
        payload.decision === 'REJECT'
          ? { rejectionReason: payload.rejectionReason ?? null }
          : undefined,
    });

    return this.serializeFarmerApplication(updated);
  }
}

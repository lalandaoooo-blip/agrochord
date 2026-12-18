import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  AllocatedLandHoldingItem,
  HoldingStatus as SharedHoldingStatus,
  LandPlanItem,
  LandSubscriptionItem,
  LandSubscriptionMutationResult,
  MyLandSubscriptionsResponse,
  SubscriptionStatus as SharedSubscriptionStatus,
} from '@agrochord/types';
import type {
  ChangeLandPlanInput,
  CreateLandSubscriptionInput,
  RenewLandSubscriptionInput,
  UpdateLandSubscriptionInput,
} from '@agrochord/validators';
import {
  type Asset,
  type AssetHolding,
  type LandPlan,
  type LandSubscription,
  Prisma,
  SubscriptionStatus,
  WalletTransactionKind,
} from '@prisma/client';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../database/prisma.service';
import {
  formatNairaKobo,
  LedgerService,
  SYSTEM_ACCOUNT_CODES,
} from '../wallet/ledger.service';

type HoldingWithAsset = AssetHolding & {
  asset: Pick<Asset, 'id' | 'slug' | 'name'>;
};

type LandSubscriptionWithDetails = LandSubscription & {
  landPlan: LandPlan;
  holdings: HoldingWithAsset[];
};

const DAY_IN_MS = 24 * 60 * 60 * 1000;
const INTERACTIVE_TX_OPTIONS = {
  maxWait: 10000,
  timeout: 15000,
} as const;

function addDurationDays(baseDate: Date, durationDays: number): Date {
  return new Date(baseDate.getTime() + durationDays * DAY_IN_MS);
}

function serializeLandPlan(plan: LandPlan): LandPlanItem {
  return {
    id: plan.id,
    slug: plan.slug,
    name: plan.name,
    areaSqm: plan.areaSqm,
    description: plan.description,
    sortOrder: plan.sortOrder,
    totalCapacityUnits: plan.totalCapacityUnits,
    priceKobo: Number(plan.priceKobo),
    durationDays: plan.durationDays,
  };
}

function serializeAllocatedHolding(
  holding: HoldingWithAsset,
): AllocatedLandHoldingItem {
  return {
    holdingId: holding.id,
    assetId: holding.asset.id,
    assetSlug: holding.asset.slug,
    assetName: holding.asset.name,
    quantity: holding.quantity,
    allocatedLandUnits: holding.allocatedLandUnits,
    status: holding.status as SharedHoldingStatus,
  };
}

function serializeSubscription(
  subscription: LandSubscriptionWithDetails,
): LandSubscriptionItem {
  const freeCapacityUnits = Math.max(
    0,
    subscription.totalCapacityUnits - subscription.usedCapacityUnits,
  );

  return {
    id: subscription.id,
    status: subscription.status as SharedSubscriptionStatus,
    totalCapacityUnits: subscription.totalCapacityUnits,
    usedCapacityUnits: subscription.usedCapacityUnits,
    freeCapacityUnits,
    autoRenew: subscription.autoRenew,
    startsAt: subscription.startsAt.toISOString(),
    expiresAt: subscription.expiresAt.toISOString(),
    cancelledAt: subscription.cancelledAt?.toISOString() ?? null,
    createdAt: subscription.createdAt.toISOString(),
    plan: serializeLandPlan(subscription.landPlan),
    allocatedHoldings: subscription.holdings.map(serializeAllocatedHolding),
  };
}

@Injectable()
export class LandService {
  public constructor(
    private readonly prismaService: PrismaService,
    private readonly ledgerService: LedgerService,
  ) {}

  private async lockSubscriptionRow(
    transactionClient: Prisma.TransactionClient,
    subscriptionId: string,
  ): Promise<void> {
    await transactionClient.$queryRaw`
      SELECT "id"
      FROM "LandSubscription"
      WHERE "id" = ${subscriptionId}
      FOR UPDATE
    `;
  }

  private async loadSubscriptionWithDetails(
    subscriptionId: string,
    client: Prisma.TransactionClient | PrismaService = this.prismaService,
  ): Promise<LandSubscriptionWithDetails> {
    const subscription = await client.landSubscription.findUnique({
      where: { id: subscriptionId },
      include: {
        landPlan: true,
        holdings: {
          include: {
            asset: {
              select: { id: true, slug: true, name: true },
            },
          },
          orderBy: { purchasedAt: 'desc' },
        },
      },
    });

    if (!subscription) {
      throw new NotFoundException({
        error: 'LAND_SUBSCRIPTION_NOT_FOUND',
        message: 'Land subscription could not be loaded',
      });
    }

    return subscription;
  }

  public async listPlans(): Promise<LandPlanItem[]> {
    const plans = await this.prismaService.landPlan.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { totalCapacityUnits: 'asc' }],
    });

    return plans.map(serializeLandPlan);
  }

  public async getMySubscriptions(
    userId: string,
  ): Promise<MyLandSubscriptionsResponse> {
    const subscriptions = await this.prismaService.landSubscription.findMany({
      where: { userId },
      include: {
        landPlan: true,
        holdings: {
          include: {
            asset: {
              select: { id: true, slug: true, name: true },
            },
          },
          orderBy: { purchasedAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const activeRecord =
      subscriptions.find(
        (entry) => entry.status === SubscriptionStatus.ACTIVE,
      ) ?? null;

    return {
      activeSubscription: activeRecord
        ? serializeSubscription(activeRecord)
        : null,
      history: subscriptions.map(serializeSubscription),
    };
  }

  public async subscribeToPlan(
    userId: string,
    input: CreateLandSubscriptionInput,
  ): Promise<LandSubscriptionMutationResult> {
    const createdId = await this.prismaService.$transaction(
      async (transactionClient) => {
        const [existingActive, plan] = await Promise.all([
          transactionClient.landSubscription.findFirst({
            where: {
              userId,
              status: SubscriptionStatus.ACTIVE,
            },
          }),
          transactionClient.landPlan.findFirst({
            where: {
              slug: input.landPlanSlug.trim(),
              isActive: true,
            },
          }),
        ]);

        if (existingActive) {
          throw new ConflictException({
            error: 'ACTIVE_SUBSCRIPTION_EXISTS',
            message:
              'You already have an active farmland subscription. Use change-plan to switch tiers.',
          });
        }

        if (!plan) {
          throw new NotFoundException({
            error: 'LAND_PLAN_NOT_FOUND',
            message: 'Selected farmland plan was not found',
          });
        }

        const reference =
          input.idempotencyKey?.trim() ||
          `LAND-SUB-${randomUUID().toUpperCase()}`;

        await this.ledgerService.debitUserWallet(
          {
            userId,
            systemAccountCode: SYSTEM_ACCOUNT_CODES.REVENUE,
            amountKobo: plan.priceKobo,
            grossAmountKobo: plan.priceKobo,
            feeKobo: 0n,
            reference,
            kind: WalletTransactionKind.LAND_SUBSCRIPTION,
            title: `${plan.name} subscription`,
            description: `Farmland subscription (${plan.name}, ${plan.totalCapacityUnits} LU)`,
            iconKind: 'land_crop',
            assetLabel: plan.name,
            breakdownRows: [
              { label: 'Plan tier', value: plan.name },
              { label: 'Capacity', value: `${plan.totalCapacityUnits} LU` },
              { label: 'Monthly fee', value: formatNairaKobo(plan.priceKobo) },
            ],
          },
          transactionClient,
        );

        const nowDate = new Date();
        const created = await transactionClient.landSubscription.create({
          data: {
            userId,
            landPlanId: plan.id,
            status: SubscriptionStatus.ACTIVE,
            totalCapacityUnits: plan.totalCapacityUnits,
            usedCapacityUnits: 0,
            autoRenew: input.autoRenew ?? true,
            startsAt: nowDate,
            expiresAt: addDurationDays(nowDate, plan.durationDays),
          },
        });

        return {
          subscriptionId: created.id,
          reference,
          chargedAmountKobo: Number(plan.priceKobo),
        };
      },
      INTERACTIVE_TX_OPTIONS,
    );

    const hydrated = await this.loadSubscriptionWithDetails(
      createdId.subscriptionId,
    );

    return {
      subscription: serializeSubscription(hydrated),
      transactionReference: createdId.reference,
      chargedAmountKobo: createdId.chargedAmountKobo,
    };
  }

  public async changePlan(
    userId: string,
    input: ChangeLandPlanInput,
  ): Promise<LandSubscriptionMutationResult> {
    const mutation = await this.prismaService.$transaction(
      async (transactionClient) => {
        const [activeSubscription, targetPlan] = await Promise.all([
          transactionClient.landSubscription.findFirst({
            where: {
              userId,
              status: SubscriptionStatus.ACTIVE,
            },
            include: { landPlan: true },
            orderBy: { createdAt: 'desc' },
          }),
          transactionClient.landPlan.findFirst({
            where: {
              slug: input.targetPlanSlug.trim(),
              isActive: true,
            },
          }),
        ]);

        if (!activeSubscription) {
          throw new NotFoundException({
            error: 'NO_ACTIVE_SUBSCRIPTION',
            message: 'No active farmland subscription found to update',
          });
        }

        if (!targetPlan) {
          throw new NotFoundException({
            error: 'LAND_PLAN_NOT_FOUND',
            message: 'Target farmland plan was not found',
          });
        }

        await this.lockSubscriptionRow(transactionClient, activeSubscription.id);

        if (targetPlan.id === activeSubscription.landPlanId) {
          throw new BadRequestException({
            error: 'SAME_LAND_PLAN',
            message: `You are already subscribed to ${targetPlan.name}`,
          });
        }

        if (
          targetPlan.totalCapacityUnits < activeSubscription.usedCapacityUnits
        ) {
          throw new ConflictException({
            error: 'INSUFFICIENT_CAPACITY_FOR_DOWNGRADE',
            message: `Cannot switch to ${targetPlan.name} (${targetPlan.totalCapacityUnits} LU) while ${activeSubscription.usedCapacityUnits} LU is actively planted.`,
          });
        }

        const priceDeltaKobo =
          targetPlan.priceKobo - activeSubscription.landPlan.priceKobo;

        let transactionReference: string | null = null;
        let chargedAmountKobo = 0n;

        if (priceDeltaKobo > 0n) {
          const reference =
            input.idempotencyKey?.trim() ||
            `LAND-UPG-${randomUUID().toUpperCase()}`;

          await this.ledgerService.debitUserWallet(
            {
              userId,
              systemAccountCode: SYSTEM_ACCOUNT_CODES.REVENUE,
              amountKobo: priceDeltaKobo,
              grossAmountKobo: priceDeltaKobo,
              feeKobo: 0n,
              reference,
              kind: WalletTransactionKind.LAND_UPGRADE,
              title: `Upgrade to ${targetPlan.name}`,
              description: `Land plan upgrade from ${activeSubscription.landPlan.name} to ${targetPlan.name}`,
              iconKind: 'land_crop',
              assetLabel: targetPlan.name,
              breakdownRows: [
                {
                  label: 'Previous tier',
                  value: activeSubscription.landPlan.name,
                },
                { label: 'New tier', value: targetPlan.name },
                {
                  label: 'Upgrade delta',
                  value: formatNairaKobo(priceDeltaKobo),
                },
              ],
            },
            transactionClient,
          );

          transactionReference = reference;
          chargedAmountKobo = priceDeltaKobo;
        }

        await transactionClient.landSubscription.update({
          where: { id: activeSubscription.id },
          data: {
            landPlanId: targetPlan.id,
            totalCapacityUnits: targetPlan.totalCapacityUnits,
          },
        });

        return {
          subscriptionId: activeSubscription.id,
          transactionReference,
          chargedAmountKobo: Number(chargedAmountKobo),
        };
      },
      INTERACTIVE_TX_OPTIONS,
    );

    const hydrated = await this.loadSubscriptionWithDetails(
      mutation.subscriptionId,
    );

    return {
      subscription: serializeSubscription(hydrated),
      transactionReference: mutation.transactionReference,
      chargedAmountKobo: mutation.chargedAmountKobo,
    };
  }

  public async renewSubscription(
    userId: string,
    input: RenewLandSubscriptionInput,
  ): Promise<LandSubscriptionMutationResult> {
    const mutation = await this.prismaService.$transaction(
      async (transactionClient) => {
        const activeSubscription =
          await transactionClient.landSubscription.findFirst({
            where: {
              userId,
              status: SubscriptionStatus.ACTIVE,
            },
            include: { landPlan: true },
            orderBy: { createdAt: 'desc' },
          });

        if (!activeSubscription) {
          throw new NotFoundException({
            error: 'NO_ACTIVE_SUBSCRIPTION',
            message: 'No active farmland subscription found to renew',
          });
        }

        await this.lockSubscriptionRow(transactionClient, activeSubscription.id);

        const plan = activeSubscription.landPlan;
        const reference =
          input.idempotencyKey?.trim() ||
          `LAND-RNW-${randomUUID().toUpperCase()}`;

        await this.ledgerService.debitUserWallet(
          {
            userId,
            systemAccountCode: SYSTEM_ACCOUNT_CODES.REVENUE,
            amountKobo: plan.priceKobo,
            grossAmountKobo: plan.priceKobo,
            feeKobo: 0n,
            reference,
            kind: WalletTransactionKind.LAND_RENEWAL,
            title: `${plan.name} renewal`,
            description: `Farmland subscription renewal (${plan.name}, +${plan.durationDays} days)`,
            iconKind: 'land_crop',
            assetLabel: plan.name,
            breakdownRows: [
              { label: 'Plan tier', value: plan.name },
              { label: 'Extension', value: `${plan.durationDays} days` },
              { label: 'Renewal fee', value: formatNairaKobo(plan.priceKobo) },
            ],
          },
          transactionClient,
        );

        const nowDate = new Date();
        const extensionAnchor =
          activeSubscription.expiresAt > nowDate
            ? activeSubscription.expiresAt
            : nowDate;
        const nextExpiresAt = addDurationDays(extensionAnchor, plan.durationDays);

        await transactionClient.landSubscription.update({
          where: { id: activeSubscription.id },
          data: {
            expiresAt: nextExpiresAt,
            autoRenew: true,
            cancelledAt: null,
          },
        });

        return {
          subscriptionId: activeSubscription.id,
          reference,
          chargedAmountKobo: Number(plan.priceKobo),
        };
      },
      INTERACTIVE_TX_OPTIONS,
    );

    const hydrated = await this.loadSubscriptionWithDetails(
      mutation.subscriptionId,
    );

    return {
      subscription: serializeSubscription(hydrated),
      transactionReference: mutation.reference,
      chargedAmountKobo: mutation.chargedAmountKobo,
    };
  }

  public async updateSubscription(
    userId: string,
    input: UpdateLandSubscriptionInput,
  ): Promise<LandSubscriptionItem> {
    const activeSubscription =
      await this.prismaService.landSubscription.findFirst({
        where: {
          userId,
          status: SubscriptionStatus.ACTIVE,
        },
        orderBy: { createdAt: 'desc' },
      });

    if (!activeSubscription) {
      throw new NotFoundException({
        error: 'NO_ACTIVE_SUBSCRIPTION',
        message: 'No active farmland subscription found to update',
      });
    }

    await this.prismaService.landSubscription.update({
      where: { id: activeSubscription.id },
      data: {
        autoRenew: input.autoRenew,
        cancelledAt: input.autoRenew ? null : new Date(),
      },
    });

    const hydrated = await this.loadSubscriptionWithDetails(
      activeSubscription.id,
    );
    return serializeSubscription(hydrated);
  }
}

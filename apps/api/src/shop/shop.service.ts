import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  type PaginatedResponse,
  type PlaceShopOrderResult,
  type SellerShopListingItem,
  type SellerShopOrderItem,
  ShopCatalogCategory as SharedShopCatalogCategory,
  ShopCheckoutMethod as SharedShopCheckoutMethod,
  ShopFulfillmentMode as SharedShopFulfillmentMode,
  type ShopCatalogProductItem,
  type ShopOrderLineItem,
  type ShopOrderMutationResult,
  ShopOrderLifecycleStatus as SharedShopOrderLifecycleStatus,
  type ShopOrderRecord,
  type ShopOrdersListResponse,
  type ShopOrderTrackingStage,
  ShopOriginType as SharedShopOriginType,
  ShopProductStatus as SharedShopProductStatus,
  type ShopProductsListResponse,
  ShopShippingTier as SharedShopShippingTier,
  UserRole as SharedUserRole,
} from '@agrochord/types';
import type {
  CreateShopListingInput,
  CreateShopOrderInput,
  ShopOrdersListQueryInput,
  ShopProductsListQueryInput,
  UpdateShopListingInput,
  UpdateShopOrderStatusInput,
} from '@agrochord/validators';
import {
  HoldingStatus,
  Prisma,
  ShopCatalogCategory,
  ShopCheckoutMethod,
  ShopFulfillmentMode,
  ShopOrderLifecycleStatus,
  type ShopOrder,
  type ShopOrderItem,
  ShopOriginType,
  type ShopProduct,
  ShopProductStatus,
  ShopShippingTier,
} from '@prisma/client';
import { randomUUID } from 'node:crypto';
import type { AuthenticatedUser } from '../auth/auth.types';
import { PrismaService } from '../database/prisma.service';
import { formatNairaKobo, LedgerService } from '../wallet/ledger.service';

const BASIS_POINTS_DIVISOR = 10_000n;
const SHOP_PLATFORM_FEE_BPS = 1000n;
const INTERACTIVE_TX_OPTIONS = {
  maxWait: 10000,
  timeout: 45000,
} as const;

const SHOP_DELIVERY_FEES_KOBO: Record<ShopShippingTier, bigint> = {
  [ShopShippingTier.STANDARD]: 100_000n,
  [ShopShippingTier.EXPRESS]: 200_000n,
};

type ShopOrderWithItems = ShopOrder & {
  items: ShopOrderItem[];
};

interface LockedShopProductRow {
  id: string;
  name: string;
  packLabel: string;
  imageKey: string;
  sellerUserId: string | null;
  priceKobo: bigint;
  stockCount: number;
  status: string;
}

interface LockedShopOrderRow {
  id: string;
  buyerUserId: string;
  status: string;
  escrowSettledAt: Date | null;
}

function buildOrderReferenceCode(): string {
  const numericStamp = String(Date.now()).slice(-4);
  const randomSuffix = randomUUID().replace(/-/g, '').slice(0, 4).toUpperCase();
  return `AG-${numericStamp}${randomSuffix}`;
}

function slugifyProductName(productName: string): string {
  const baseSlug = productName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const uniqueSuffix = randomUUID().slice(0, 8);
  return `${baseSlug || 'produce'}-${uniqueSuffix}`;
}

function mapOriginSourceLabel(origin: ShopOriginType): string {
  if (origin === ShopOriginType.PROCESSED) {
    return 'Processed by Agrochord';
  }
  if (origin === ShopOriginType.OTHER) {
    return 'Investor listing';
  }
  return 'Verified farmer';
}

function serializeShopProduct(product: ShopProduct): ShopCatalogProductItem {
  return {
    id: product.id,
    slug: product.slug,
    sellerUserId: product.sellerUserId,
    holdingId: product.holdingId,
    name: product.name,
    packLabel: product.packLabel,
    category: product.category as unknown as SharedShopCatalogCategory,
    origin: product.origin as unknown as SharedShopOriginType,
    sourceLabel: product.sourceLabel,
    priceKobo: Number(product.priceKobo),
    stockCount: product.stockCount,
    deliveryMode: product.deliveryMode as unknown as SharedShopFulfillmentMode,
    status: product.status as unknown as SharedShopProductStatus,
    imageKey: product.imageKey,
    galleryImageKeys: product.galleryImageKeys,
    isUserListing: product.sellerUserId !== null,
    seller: {
      userId: product.sellerUserId,
      name: product.sellerName,
      location: product.sellerLocation,
      farmName: product.sellerFarmName,
      verifiedLabel: product.sellerVerifiedLabel,
      rating: product.sellerRating,
      phoneDisplay: product.sellerPhoneDisplay,
      avatarImageKey: product.sellerAvatarImageKey,
    },
    traceability: {
      harvestedLabel: product.harvestedLabel,
      packedLabel: product.packedLabel,
      batchId: product.batchId,
    },
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
  };
}

function serializeShopOrderItem(item: ShopOrderItem): ShopOrderLineItem {
  return {
    id: item.id,
    productId: item.productId,
    sellerUserId: item.sellerUserId,
    productName: item.productName,
    packLabel: item.packLabel,
    imageKey: item.imageKey,
    quantity: item.quantity,
    unitPriceKobo: Number(item.unitPriceKobo),
    lineTotalKobo: Number(item.lineTotalKobo),
    platformFeeKobo: Number(item.platformFeeKobo),
    sellerNetKobo: Number(item.sellerNetKobo),
  };
}

function buildShopOrderStages(order: ShopOrder): ShopOrderTrackingStage[] {
  if (order.status === ShopOrderLifecycleStatus.CANCELLED) {
    return [
      {
        status: SharedShopOrderLifecycleStatus.PLACED,
        title: 'Order Placed',
        subtitle: 'Order received and escrow held',
        completed: true,
        timestamp: order.createdAt.toISOString(),
      },
      {
        status: SharedShopOrderLifecycleStatus.CANCELLED,
        title: 'Order Cancelled',
        subtitle: 'Stock restored and payment refunded to wallet',
        completed: true,
        timestamp: (order.cancelledAt ?? order.updatedAt).toISOString(),
      },
    ];
  }

  const rankByStatus: Record<ShopOrderLifecycleStatus, number> = {
    [ShopOrderLifecycleStatus.PLACED]: 0,
    [ShopOrderLifecycleStatus.PACKED]: 1,
    [ShopOrderLifecycleStatus.IN_TRANSIT]: 2,
    [ShopOrderLifecycleStatus.DELIVERED]: 3,
    [ShopOrderLifecycleStatus.CANCELLED]: -1,
  };
  const currentRank = rankByStatus[order.status];

  return [
    {
      status: SharedShopOrderLifecycleStatus.PLACED,
      title: 'Order Placed',
      subtitle: 'Payment held safely in Agrochord escrow',
      completed: currentRank >= 0,
      timestamp: order.createdAt.toISOString(),
    },
    {
      status: SharedShopOrderLifecycleStatus.PACKED,
      title: 'Packed at the Farm',
      subtitle: 'Produce quality checked and sealed',
      completed: currentRank >= 1,
      timestamp: order.packedAt ? order.packedAt.toISOString() : null,
    },
    {
      status: SharedShopOrderLifecycleStatus.IN_TRANSIT,
      title: 'On the Way',
      subtitle:
        order.deliveryOption === ShopShippingTier.EXPRESS
          ? 'Express dispatch courier assigned'
          : 'Standard farm logistics in transit',
      completed: currentRank >= 2,
      timestamp: order.dispatchedAt ? order.dispatchedAt.toISOString() : null,
    },
    {
      status: SharedShopOrderLifecycleStatus.DELIVERED,
      title: 'Delivered',
      subtitle: 'Delivery confirmed and seller payout released',
      completed: currentRank >= 3,
      timestamp: order.deliveredAt ? order.deliveredAt.toISOString() : null,
    },
  ];
}

function serializeShopOrder(order: ShopOrderWithItems): ShopOrderRecord {
  return {
    id: order.id,
    referenceCode: order.referenceCode,
    buyerUserId: order.buyerUserId,
    subtotalKobo: Number(order.subtotalKobo),
    deliveryFeeKobo: Number(order.deliveryFeeKobo),
    totalKobo: Number(order.totalKobo),
    deliveryOption: order.deliveryOption as unknown as SharedShopShippingTier,
    paymentMethod: order.paymentMethod as unknown as SharedShopCheckoutMethod,
    status: order.status as unknown as SharedShopOrderLifecycleStatus,
    deliveryStreet: order.deliveryStreet,
    deliveryRegion: order.deliveryRegion,
    recipientPhone: order.recipientPhone,
    notes: order.notes,
    escrowSettledAt: order.escrowSettledAt
      ? order.escrowSettledAt.toISOString()
      : null,
    packedAt: order.packedAt ? order.packedAt.toISOString() : null,
    dispatchedAt: order.dispatchedAt ? order.dispatchedAt.toISOString() : null,
    deliveredAt: order.deliveredAt ? order.deliveredAt.toISOString() : null,
    cancelledAt: order.cancelledAt ? order.cancelledAt.toISOString() : null,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    items: order.items.map(serializeShopOrderItem),
    stages: buildShopOrderStages(order),
  };
}

@Injectable()
export class ShopService {
  public constructor(
    private readonly prismaService: PrismaService,
    private readonly ledgerService: LedgerService,
  ) {}

  private buildProductOrderBy(
    sortOption: ShopProductsListQueryInput['sort'],
  ): Prisma.ShopProductOrderByWithRelationInput[] {
    switch (sortOption) {
      case 'price_asc':
        return [{ priceKobo: 'asc' }, { createdAt: 'desc' }];
      case 'price_desc':
        return [{ priceKobo: 'desc' }, { createdAt: 'desc' }];
      case 'newest':
        return [{ createdAt: 'desc' }];
      case 'featured':
      default:
        return [{ stockCount: 'desc' }, { createdAt: 'desc' }];
    }
  }

  public async listProducts(
    query: ShopProductsListQueryInput,
  ): Promise<ShopProductsListResponse> {
    const trimmedSearch = query.search?.trim();

    const whereClause: Prisma.ShopProductWhereInput = {
      ...(query.includeSoldOut
        ? {
            status: {
              in: [ShopProductStatus.ACTIVE, ShopProductStatus.SOLD_OUT],
            },
          }
        : {
            status: ShopProductStatus.ACTIVE,
            stockCount: { gt: 0 },
          }),
      ...(query.category
        ? { category: query.category as unknown as ShopCatalogCategory }
        : {}),
      ...(query.origin
        ? { origin: query.origin as unknown as ShopOriginType }
        : {}),
      ...(query.sellerUserId ? { sellerUserId: query.sellerUserId } : {}),
      ...(trimmedSearch
        ? {
            OR: [
              { name: { contains: trimmedSearch, mode: 'insensitive' } },
              { packLabel: { contains: trimmedSearch, mode: 'insensitive' } },
              { sellerName: { contains: trimmedSearch, mode: 'insensitive' } },
              {
                sellerFarmName: {
                  contains: trimmedSearch,
                  mode: 'insensitive',
                },
              },
              {
                sellerLocation: {
                  contains: trimmedSearch,
                  mode: 'insensitive',
                },
              },
            ],
          }
        : {}),
    };

    const skipCount = (query.page - 1) * query.limit;

    const [totalItems, products] = await Promise.all([
      this.prismaService.shopProduct.count({ where: whereClause }),
      this.prismaService.shopProduct.findMany({
        where: whereClause,
        orderBy: this.buildProductOrderBy(query.sort),
        skip: skipCount,
        take: query.limit,
      }),
    ]);

    const totalPages = Math.max(1, Math.ceil(totalItems / query.limit));

    return {
      items: products.map(serializeShopProduct),
      pagination: {
        page: query.page,
        limit: query.limit,
        totalItems,
        totalPages,
        hasNextPage: query.page < totalPages,
      },
    };
  }

  public async getProductDetail(
    idOrSlug: string,
  ): Promise<ShopCatalogProductItem> {
    const product = await this.prismaService.shopProduct.findFirst({
      where: {
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      },
    });

    if (!product) {
      throw new NotFoundException({
        error: 'SHOP_PRODUCT_NOT_FOUND',
        message: 'Shop product listing not found',
      });
    }

    return serializeShopProduct(product);
  }

  private async countWaitingOrdersByProductIds(
    productIds: string[],
  ): Promise<Map<string, number>> {
    const countMap = new Map<string, number>();
    if (productIds.length === 0) {
      return countMap;
    }

    const activeOrderItems = await this.prismaService.shopOrderItem.findMany({
      where: {
        productId: { in: productIds },
        order: {
          status: {
            in: [
              ShopOrderLifecycleStatus.PLACED,
              ShopOrderLifecycleStatus.PACKED,
              ShopOrderLifecycleStatus.IN_TRANSIT,
            ],
          },
        },
      },
      select: {
        productId: true,
        orderId: true,
      },
    });

    const distinctOrdersByProduct = new Map<string, Set<string>>();
    for (const item of activeOrderItems) {
      let orderSet = distinctOrdersByProduct.get(item.productId);
      if (!orderSet) {
        orderSet = new Set<string>();
        distinctOrdersByProduct.set(item.productId, orderSet);
      }
      orderSet.add(item.orderId);
    }

    for (const [productId, orderSet] of distinctOrdersByProduct.entries()) {
      countMap.set(productId, orderSet.size);
    }

    return countMap;
  }

  public async listSellerListings(
    userId: string,
  ): Promise<SellerShopListingItem[]> {
    const listings = await this.prismaService.shopProduct.findMany({
      where: { sellerUserId: userId },
      orderBy: { createdAt: 'desc' },
    });

    const waitingCounts = await this.countWaitingOrdersByProductIds(
      listings.map((listing) => listing.id),
    );

    return listings.map((listing) => ({
      ...serializeShopProduct(listing),
      ordersWaiting: waitingCounts.get(listing.id) ?? 0,
    }));
  }

  public async createSellerListing(
    userId: string,
    input: CreateShopListingInput,
  ): Promise<SellerShopListingItem> {
    const sellerUser = await this.prismaService.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        firstName: true,
        lastName: true,
        phoneNumber: true,
        farmerVerificationStatus: true,
      },
    });

    if (!sellerUser) {
      throw new NotFoundException({
        error: 'USER_NOT_FOUND',
        message: 'Seller user profile not found',
      });
    }

    let linkedHoldingId: string | null = null;
    if (input.holdingId) {
      const holding = await this.prismaService.assetHolding.findFirst({
        where: { id: input.holdingId, userId },
      });

      if (!holding) {
        throw new NotFoundException({
          error: 'HOLDING_NOT_FOUND',
          message: 'Referenced holding not found',
        });
      }

      if (
        holding.status !== HoldingStatus.MATURED &&
        holding.status !== HoldingStatus.PROCESSING_REQUESTED
      ) {
        throw new ConflictException({
          error: 'HOLDING_NOT_ELIGIBLE_FOR_SHOP',
          message:
            'Only matured or processed holdings can be linked to a shop listing.',
        });
      }

      linkedHoldingId = holding.id;
    }

    const origin = (input.origin ??
      SharedShopOriginType.HARVEST) as unknown as ShopOriginType;
    const galleryImages =
      input.imageKeys && input.imageKeys.length > 0
        ? input.imageKeys
        : ['asset-layer-hens'];
    const leadImageKey = galleryImages[0] ?? 'asset-layer-hens';
    const displaySellerName =
      sellerUser.name.trim() ||
      `${sellerUser.firstName} ${sellerUser.lastName}`.trim() ||
      'Agrochord Seller';
    const batchSuffix = randomUUID().slice(0, 6).toUpperCase();

    const createdListing = await this.prismaService.shopProduct.create({
      data: {
        slug: slugifyProductName(input.name),
        sellerUserId: userId,
        holdingId: linkedHoldingId,
        name: input.name.trim(),
        packLabel: input.packLabel.trim(),
        category: input.category as unknown as ShopCatalogCategory,
        origin,
        sourceLabel: mapOriginSourceLabel(origin),
        priceKobo: BigInt(input.priceKobo),
        stockCount: input.stockCount,
        deliveryMode: (input.deliveryMode ??
          SharedShopFulfillmentMode.AGROCHORD) as unknown as ShopFulfillmentMode,
        status: ShopProductStatus.ACTIVE,
        imageKey: leadImageKey,
        galleryImageKeys: galleryImages,
        sellerName: displaySellerName,
        sellerLocation: input.location?.trim() || 'Nigeria',
        sellerFarmName:
          input.farmName?.trim() || `${displaySellerName} Farm Storefront`,
        sellerVerifiedLabel:
          sellerUser.farmerVerificationStatus === 'VERIFIED'
            ? 'Verified Farmer'
            : 'Agrochord Investor',
        sellerRating: '5.0',
        sellerPhoneDisplay: sellerUser.phoneNumber ?? '+234 800 247 6246',
        sellerAvatarImageKey: leadImageKey,
        harvestedLabel: 'today',
        packedLabel: 'today',
        batchId: `USR-${new Date().getFullYear()}-${batchSuffix}`,
      },
    });

    return {
      ...serializeShopProduct(createdListing),
      ordersWaiting: 0,
    };
  }

  public async updateSellerListing(
    userId: string,
    listingId: string,
    input: UpdateShopListingInput,
  ): Promise<SellerShopListingItem> {
    const existingListing = await this.prismaService.shopProduct.findFirst({
      where: { id: listingId, sellerUserId: userId },
    });

    if (!existingListing) {
      throw new NotFoundException({
        error: 'SHOP_LISTING_NOT_FOUND',
        message: 'Seller shop listing not found',
      });
    }

    const nextStockCount = input.stockCount ?? existingListing.stockCount;
    let nextStatus =
      input.status !== undefined
        ? (input.status as unknown as ShopProductStatus)
        : existingListing.status;

    if (nextStockCount === 0 && nextStatus === ShopProductStatus.ACTIVE) {
      nextStatus = ShopProductStatus.SOLD_OUT;
    } else if (
      input.stockCount !== undefined &&
      input.stockCount > 0 &&
      input.status === undefined &&
      existingListing.status === ShopProductStatus.SOLD_OUT
    ) {
      nextStatus = ShopProductStatus.ACTIVE;
    }

    const updatedListing = await this.prismaService.shopProduct.update({
      where: { id: existingListing.id },
      data: {
        ...(input.name !== undefined ? { name: input.name.trim() } : {}),
        ...(input.packLabel !== undefined
          ? { packLabel: input.packLabel.trim() }
          : {}),
        ...(input.priceKobo !== undefined
          ? { priceKobo: BigInt(input.priceKobo) }
          : {}),
        ...(input.stockCount !== undefined
          ? { stockCount: nextStockCount }
          : {}),
        ...(input.deliveryMode !== undefined
          ? {
              deliveryMode:
                input.deliveryMode as unknown as ShopFulfillmentMode,
            }
          : {}),
        status: nextStatus,
      },
    });

    const waitingCounts = await this.countWaitingOrdersByProductIds([
      updatedListing.id,
    ]);

    return {
      ...serializeShopProduct(updatedListing),
      ordersWaiting: waitingCounts.get(updatedListing.id) ?? 0,
    };
  }

  public async listSellerOrders(
    userId: string,
    query: ShopOrdersListQueryInput,
  ): Promise<PaginatedResponse<SellerShopOrderItem>> {
    const whereClause: Prisma.ShopOrderWhereInput = {
      items: {
        some: { sellerUserId: userId },
      },
      ...(query.status
        ? { status: query.status as unknown as ShopOrderLifecycleStatus }
        : {}),
    };

    const skipCount = (query.page - 1) * query.limit;

    const [totalItems, orders] = await Promise.all([
      this.prismaService.shopOrder.count({ where: whereClause }),
      this.prismaService.shopOrder.findMany({
        where: whereClause,
        include: {
          items: {
            where: { sellerUserId: userId },
            orderBy: { createdAt: 'asc' },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: skipCount,
        take: query.limit,
      }),
    ]);

    const items: SellerShopOrderItem[] = orders.map((order) => {
      let sellerGrossKobo = 0n;
      let sellerFeeKobo = 0n;
      let sellerNetKobo = 0n;

      for (const orderItem of order.items) {
        sellerGrossKobo += orderItem.lineTotalKobo;
        sellerFeeKobo += orderItem.platformFeeKobo;
        sellerNetKobo += orderItem.sellerNetKobo;
      }

      return {
        orderId: order.id,
        referenceCode: order.referenceCode,
        status: order.status as unknown as SharedShopOrderLifecycleStatus,
        deliveryOption: order.deliveryOption as unknown as SharedShopShippingTier,
        deliveryStreet: order.deliveryStreet,
        deliveryRegion: order.deliveryRegion,
        recipientPhone: order.recipientPhone,
        escrowSettledAt: order.escrowSettledAt
          ? order.escrowSettledAt.toISOString()
          : null,
        createdAt: order.createdAt.toISOString(),
        updatedAt: order.updatedAt.toISOString(),
        sellerGrossKobo: Number(sellerGrossKobo),
        sellerFeeKobo: Number(sellerFeeKobo),
        sellerNetKobo: Number(sellerNetKobo),
        items: order.items.map(serializeShopOrderItem),
      };
    });

    const totalPages = Math.max(1, Math.ceil(totalItems / query.limit));

    return {
      items,
      pagination: {
        page: query.page,
        limit: query.limit,
        totalItems,
        totalPages,
        hasNextPage: query.page < totalPages,
      },
    };
  }

  public async placeOrder(
    userId: string,
    input: CreateShopOrderInput,
  ): Promise<PlaceShopOrderResult> {
    if (input.paymentMethod === SharedShopCheckoutMethod.CARD_TRANSFER) {
      throw new ConflictException({
        error: 'PAYMENT_METHOD_UNAVAILABLE',
        message:
          'Card and bank transfer checkout will be enabled when payment gateway integration is live. Please pay with your Agrochord wallet.',
      });
    }

    const idempotencyReference = input.idempotencyKey
      ? `shop_ord_${input.idempotencyKey.trim()}`
      : `shop_ord_${randomUUID()}`;

    const quantityByProductMap = new Map<string, number>();
    for (const lineItem of input.items) {
      const existingQty = quantityByProductMap.get(lineItem.productId) ?? 0;
      quantityByProductMap.set(
        lineItem.productId,
        existingQty + lineItem.quantity,
      );
    }

    const sortedProductIds = Array.from(quantityByProductMap.keys()).sort();

    const outcome = await this.prismaService.$transaction(
      async (transactionClient) => {
        const existingOrder = await transactionClient.shopOrder.findUnique({
          where: { idempotencyReference },
          include: { items: { orderBy: { createdAt: 'asc' } } },
        });

        if (existingOrder) {
          if (existingOrder.buyerUserId !== userId) {
            throw new ConflictException({
              error: 'IDEMPOTENCY_CONFLICT',
              message:
                'Order idempotency key was already used by another account',
            });
          }

          const wallet = await transactionClient.wallet.findUnique({
            where: { userId },
          });

          return {
            order: existingOrder,
            walletAvailableBalanceKobo: Number(
              wallet?.availableBalanceKobo ?? 0n,
            ),
          };
        }

        const lockedProducts = await transactionClient.$queryRaw<
          LockedShopProductRow[]
        >`SELECT id, name, "packLabel", "imageKey", "sellerUserId", "priceKobo", "stockCount", status::text AS status FROM "ShopProduct" WHERE id = ANY(${sortedProductIds}) ORDER BY id ASC FOR UPDATE`;

        const lockedProductMap = new Map<string, LockedShopProductRow>();
        for (const productRow of lockedProducts) {
          lockedProductMap.set(productRow.id, productRow);
        }

        let subtotalKobo = 0n;
        const preparedItems: Array<{
          productId: string;
          sellerUserId: string | null;
          productName: string;
          packLabel: string;
          imageKey: string;
          quantity: number;
          unitPriceKobo: bigint;
          lineTotalKobo: bigint;
          platformFeeKobo: bigint;
          sellerNetKobo: bigint;
          nextStockCount: number;
        }> = [];

        for (const productId of sortedProductIds) {
          const requestedQty = quantityByProductMap.get(productId) ?? 0;
          const lockedProduct = lockedProductMap.get(productId);

          if (!lockedProduct) {
            throw new NotFoundException({
              error: 'SHOP_PRODUCT_NOT_FOUND',
              message: `Shop product "${productId}" was not found`,
            });
          }

          if (lockedProduct.sellerUserId === userId) {
            throw new ConflictException({
              error: 'CANNOT_BUY_OWN_LISTING',
              message: `You cannot purchase your own shop listing ("${lockedProduct.name}").`,
            });
          }

          if (lockedProduct.status !== ShopProductStatus.ACTIVE) {
            throw new ConflictException({
              error: 'SHOP_PRODUCT_UNAVAILABLE',
              message: `"${lockedProduct.name}" is currently unavailable (${lockedProduct.status}).`,
            });
          }

          if (lockedProduct.stockCount < requestedQty) {
            throw new ConflictException({
              error: 'INSUFFICIENT_SHOP_STOCK',
              message: `Requested ${requestedQty} of "${lockedProduct.name}", but only ${lockedProduct.stockCount} remain in stock.`,
            });
          }

          const lineTotalKobo = lockedProduct.priceKobo * BigInt(requestedQty);
          const platformFeeKobo = lockedProduct.sellerUserId
            ? (lineTotalKobo * SHOP_PLATFORM_FEE_BPS) / BASIS_POINTS_DIVISOR
            : 0n;
          const sellerNetKobo = lineTotalKobo - platformFeeKobo;

          subtotalKobo += lineTotalKobo;
          preparedItems.push({
            productId: lockedProduct.id,
            sellerUserId: lockedProduct.sellerUserId,
            productName: lockedProduct.name,
            packLabel: lockedProduct.packLabel,
            imageKey: lockedProduct.imageKey,
            quantity: requestedQty,
            unitPriceKobo: lockedProduct.priceKobo,
            lineTotalKobo,
            platformFeeKobo,
            sellerNetKobo,
            nextStockCount: lockedProduct.stockCount - requestedQty,
          });
        }

        const deliveryTier =
          input.deliveryOption as unknown as ShopShippingTier;
        const deliveryFeeKobo = SHOP_DELIVERY_FEES_KOBO[deliveryTier];
        const totalKobo = subtotalKobo + deliveryFeeKobo;
        const referenceCode = buildOrderReferenceCode();

        const paymentResult =
          await this.ledgerService.recordShopOrderPayment(
            {
              userId,
              amountKobo: totalKobo,
              grossAmountKobo: subtotalKobo,
              feeKobo: deliveryFeeKobo,
              reference: idempotencyReference,
              title: `Farm Shop Order (${referenceCode})`,
              description: `${preparedItems.length} produce item${preparedItems.length === 1 ? '' : 's'} with ${input.deliveryOption.toLowerCase()} delivery`,
              iconKind: 'shop',
              assetLabel: preparedItems[0]?.productName ?? 'Farm Shop',
              breakdownRows: [
                {
                  label: 'Produce Subtotal',
                  value: formatNairaKobo(subtotalKobo),
                },
                {
                  label: `${input.deliveryOption === SharedShopShippingTier.EXPRESS ? 'Express' : 'Standard'} Delivery`,
                  value: formatNairaKobo(deliveryFeeKobo),
                },
                {
                  label: 'Total Escrowed',
                  value: formatNairaKobo(totalKobo),
                  tone: 'error',
                },
              ],
              metadata: {
                referenceCode,
                itemCount: preparedItems.length,
                deliveryOption: input.deliveryOption,
              },
            },
            transactionClient,
          );

        for (const preparedItem of preparedItems) {
          await transactionClient.shopProduct.update({
            where: { id: preparedItem.productId },
            data: {
              stockCount: preparedItem.nextStockCount,
              status:
                preparedItem.nextStockCount === 0
                  ? ShopProductStatus.SOLD_OUT
                  : ShopProductStatus.ACTIVE,
            },
          });
        }

        const createdOrder = await transactionClient.shopOrder.create({
          data: {
            referenceCode,
            idempotencyReference,
            buyerUserId: userId,
            subtotalKobo,
            deliveryFeeKobo,
            totalKobo,
            deliveryOption: deliveryTier,
            paymentMethod: ShopCheckoutMethod.WALLET,
            status: ShopOrderLifecycleStatus.PLACED,
            deliveryStreet: input.deliveryStreet.trim(),
            deliveryRegion: input.deliveryRegion.trim(),
            recipientPhone: input.recipientPhone?.trim() ?? null,
            notes: input.notes?.trim() ?? null,
            items: {
              create: preparedItems.map((item) => ({
                productId: item.productId,
                sellerUserId: item.sellerUserId,
                productName: item.productName,
                packLabel: item.packLabel,
                imageKey: item.imageKey,
                quantity: item.quantity,
                unitPriceKobo: item.unitPriceKobo,
                lineTotalKobo: item.lineTotalKobo,
                platformFeeKobo: item.platformFeeKobo,
                sellerNetKobo: item.sellerNetKobo,
              })),
            },
          },
          include: {
            items: { orderBy: { createdAt: 'asc' } },
          },
        });

        return {
          order: createdOrder,
          walletAvailableBalanceKobo: Number(
            paymentResult.userWallet.availableBalanceKobo,
          ),
        };
      },
      INTERACTIVE_TX_OPTIONS,
    );

    return {
      order: serializeShopOrder(outcome.order),
      transactionReference: idempotencyReference,
      walletAvailableBalanceKobo: outcome.walletAvailableBalanceKobo,
    };
  }

  public async listBuyerOrders(
    userId: string,
    query: ShopOrdersListQueryInput,
  ): Promise<ShopOrdersListResponse> {
    const whereClause: Prisma.ShopOrderWhereInput = {
      buyerUserId: userId,
      ...(query.status
        ? { status: query.status as unknown as ShopOrderLifecycleStatus }
        : {}),
    };

    const skipCount = (query.page - 1) * query.limit;

    const [totalItems, orders] = await Promise.all([
      this.prismaService.shopOrder.count({ where: whereClause }),
      this.prismaService.shopOrder.findMany({
        where: whereClause,
        include: { items: { orderBy: { createdAt: 'asc' } } },
        orderBy: { createdAt: 'desc' },
        skip: skipCount,
        take: query.limit,
      }),
    ]);

    const totalPages = Math.max(1, Math.ceil(totalItems / query.limit));

    return {
      items: orders.map(serializeShopOrder),
      pagination: {
        page: query.page,
        limit: query.limit,
        totalItems,
        totalPages,
        hasNextPage: query.page < totalPages,
      },
    };
  }

  public async getBuyerOrderDetail(
    userId: string,
    orderId: string,
  ): Promise<ShopOrderRecord> {
    const order = await this.prismaService.shopOrder.findFirst({
      where: {
        buyerUserId: userId,
        OR: [{ id: orderId }, { referenceCode: orderId }],
      },
      include: { items: { orderBy: { createdAt: 'asc' } } },
    });

    if (!order) {
      throw new NotFoundException({
        error: 'SHOP_ORDER_NOT_FOUND',
        message: 'Shop order not found',
      });
    }

    return serializeShopOrder(order);
  }

  private async settleOrderEscrow(
    transactionClient: Prisma.TransactionClient,
    orderId: string,
  ): Promise<string | null> {
    const lockedOrders = await transactionClient.$queryRaw<
      LockedShopOrderRow[]
    >`SELECT id, "buyerUserId", status::text AS status, "escrowSettledAt" FROM "ShopOrder" WHERE id = ${orderId} FOR UPDATE`;

    const lockedOrder = lockedOrders[0];
    if (!lockedOrder) {
      throw new NotFoundException({
        error: 'SHOP_ORDER_NOT_FOUND',
        message: 'Shop order not found for escrow settlement',
      });
    }

    if (lockedOrder.escrowSettledAt) {
      return null;
    }

    const order = await transactionClient.shopOrder.findUniqueOrThrow({
      where: { id: lockedOrder.id },
      include: { items: { orderBy: { createdAt: 'asc' } } },
    });

    const sellerBuckets = new Map<
      string,
      {
        grossKobo: bigint;
        feeKobo: bigint;
        netKobo: bigint;
        productNames: string[];
      }
    >();
    let platformSubtotalKobo = 0n;

    for (const orderItem of order.items) {
      if (orderItem.sellerUserId) {
        const existingBucket = sellerBuckets.get(orderItem.sellerUserId) ?? {
          grossKobo: 0n,
          feeKobo: 0n,
          netKobo: 0n,
          productNames: [],
        };
        existingBucket.grossKobo += orderItem.lineTotalKobo;
        existingBucket.feeKobo += orderItem.platformFeeKobo;
        existingBucket.netKobo += orderItem.sellerNetKobo;
        existingBucket.productNames.push(
          `${orderItem.quantity}x ${orderItem.productName}`,
        );
        sellerBuckets.set(orderItem.sellerUserId, existingBucket);
      } else {
        platformSubtotalKobo += orderItem.lineTotalKobo;
      }
    }

    let lastReference: string | null = null;

    for (const [sellerUserId, bucket] of sellerBuckets.entries()) {
      const sellerReference = `${order.referenceCode}:seller:${sellerUserId}`;
      lastReference = sellerReference;

      await this.ledgerService.settleShopSellerPayoutFromEscrow(
        {
          sellerUserId,
          grossAmountKobo: bucket.grossKobo,
          feeAmountKobo: bucket.feeKobo,
          sellerNetAmountKobo: bucket.netKobo,
          reference: sellerReference,
          title: `Shop Payout (${order.referenceCode})`,
          description: `Delivered produce order: ${bucket.productNames.join(', ')}`,
          iconKind: 'shop_sale',
          assetLabel: bucket.productNames[0] ?? 'Farm Shop',
          breakdownRows: [
            {
              label: 'Order Items Gross',
              value: formatNairaKobo(bucket.grossKobo),
            },
            {
              label: 'Platform Fee (10%)',
              value: `-${formatNairaKobo(bucket.feeKobo)}`,
            },
            {
              label: 'Net Credited',
              value: formatNairaKobo(bucket.netKobo),
              tone: 'success',
            },
          ],
          metadata: {
            shopOrderId: order.id,
            referenceCode: order.referenceCode,
            sellerUserId,
          },
        },
        transactionClient,
      );
    }

    const platformAndDeliveryKobo =
      platformSubtotalKobo + order.deliveryFeeKobo;
    if (platformAndDeliveryKobo > 0n) {
      const platformReference = `${order.referenceCode}:platform`;
      lastReference = platformReference;

      await this.ledgerService.transferEscrowToRevenue(
        {
          amountKobo: platformAndDeliveryKobo,
          reference: platformReference,
          title: `Shop Revenue & Delivery (${order.referenceCode})`,
          description: 'Platform produce revenue and dispatch logistics fee',
          iconKind: 'shop',
          assetLabel: order.referenceCode,
          breakdownRows: [
            {
              label: 'Platform Produce Subtotal',
              value: formatNairaKobo(platformSubtotalKobo),
            },
            {
              label: 'Delivery Logistics Fee',
              value: formatNairaKobo(order.deliveryFeeKobo),
            },
          ],
          metadata: {
            shopOrderId: order.id,
            referenceCode: order.referenceCode,
          },
        },
        transactionClient,
      );
    }

    await transactionClient.shopOrder.update({
      where: { id: order.id },
      data: { escrowSettledAt: new Date() },
    });

    return lastReference;
  }

  public async confirmOrderDelivery(
    userId: string,
    orderId: string,
  ): Promise<ShopOrderMutationResult> {
    const outcome = await this.prismaService.$transaction(
      async (transactionClient) => {
        const order = await transactionClient.shopOrder.findFirst({
          where: {
            buyerUserId: userId,
            OR: [{ id: orderId }, { referenceCode: orderId }],
          },
        });

        if (!order) {
          throw new NotFoundException({
            error: 'SHOP_ORDER_NOT_FOUND',
            message: 'Shop order not found',
          });
        }

        if (order.status === ShopOrderLifecycleStatus.CANCELLED) {
          throw new ConflictException({
            error: 'ORDER_CANCELLED',
            message: 'Cancelled orders cannot be confirmed as delivered.',
          });
        }

        const now = new Date();
        if (order.status !== ShopOrderLifecycleStatus.DELIVERED) {
          await transactionClient.shopOrder.update({
            where: { id: order.id },
            data: {
              status: ShopOrderLifecycleStatus.DELIVERED,
              packedAt: order.packedAt ?? now,
              dispatchedAt: order.dispatchedAt ?? now,
              deliveredAt: now,
            },
          });
        }

        const settlementReference = await this.settleOrderEscrow(
          transactionClient,
          order.id,
        );

        const [hydratedOrder, buyerWallet] = await Promise.all([
          transactionClient.shopOrder.findUniqueOrThrow({
            where: { id: order.id },
            include: { items: { orderBy: { createdAt: 'asc' } } },
          }),
          transactionClient.wallet.findUnique({ where: { userId } }),
        ]);

        return {
          order: hydratedOrder,
          settlementReference,
          walletAvailableBalanceKobo: Number(
            buyerWallet?.availableBalanceKobo ?? 0n,
          ),
        };
      },
      INTERACTIVE_TX_OPTIONS,
    );

    return {
      order: serializeShopOrder(outcome.order),
      settlementOrRefundReference: outcome.settlementReference,
      walletAvailableBalanceKobo: outcome.walletAvailableBalanceKobo,
    };
  }

  public async cancelOrder(
    userId: string,
    orderId: string,
  ): Promise<ShopOrderMutationResult> {
    const outcome = await this.prismaService.$transaction(
      async (transactionClient) => {
        const order = await transactionClient.shopOrder.findFirst({
          where: {
            buyerUserId: userId,
            OR: [{ id: orderId }, { referenceCode: orderId }],
          },
          include: { items: { orderBy: { createdAt: 'asc' } } },
        });

        if (!order) {
          throw new NotFoundException({
            error: 'SHOP_ORDER_NOT_FOUND',
            message: 'Shop order not found',
          });
        }

        const lockedOrders = await transactionClient.$queryRaw<
          LockedShopOrderRow[]
        >`SELECT id, "buyerUserId", status::text AS status, "escrowSettledAt" FROM "ShopOrder" WHERE id = ${order.id} FOR UPDATE`;
        const lockedOrder = lockedOrders[0];

        if (
          !lockedOrder ||
          (lockedOrder.status !== ShopOrderLifecycleStatus.PLACED &&
            lockedOrder.status !== ShopOrderLifecycleStatus.PACKED)
        ) {
          throw new ConflictException({
            error: 'ORDER_CANNOT_BE_CANCELLED',
            message: `Orders in status ${lockedOrder?.status ?? order.status} can no longer be cancelled.`,
          });
        }

        const sortedProductIds = Array.from(
          new Set(order.items.map((item) => item.productId)),
        ).sort();

        const lockedProducts = await transactionClient.$queryRaw<
          LockedShopProductRow[]
        >`SELECT id, name, "packLabel", "imageKey", "sellerUserId", "priceKobo", "stockCount", status::text AS status FROM "ShopProduct" WHERE id = ANY(${sortedProductIds}) ORDER BY id ASC FOR UPDATE`;

        const productMap = new Map<string, LockedShopProductRow>();
        for (const productRow of lockedProducts) {
          productMap.set(productRow.id, productRow);
        }

        const qtyToRestoreByProduct = new Map<string, number>();
        for (const orderItem of order.items) {
          const prevQty = qtyToRestoreByProduct.get(orderItem.productId) ?? 0;
          qtyToRestoreByProduct.set(
            orderItem.productId,
            prevQty + orderItem.quantity,
          );
        }

        for (const productId of sortedProductIds) {
          const lockedProduct = productMap.get(productId);
          const restoreQty = qtyToRestoreByProduct.get(productId) ?? 0;
          if (!lockedProduct || restoreQty <= 0) {
            continue;
          }

          const nextStockCount = lockedProduct.stockCount + restoreQty;
          await transactionClient.shopProduct.update({
            where: { id: productId },
            data: {
              stockCount: nextStockCount,
              status:
                lockedProduct.status === ShopProductStatus.SOLD_OUT &&
                nextStockCount > 0
                  ? ShopProductStatus.ACTIVE
                  : (lockedProduct.status as ShopProductStatus),
            },
          });
        }

        const refundReference = `shop_ref_${order.referenceCode}`;
        const refundResult = await this.ledgerService.refundShopOrderFromEscrow(
          {
            userId,
            amountKobo: order.totalKobo,
            grossAmountKobo: order.totalKobo,
            feeKobo: 0n,
            reference: refundReference,
            title: `Shop Order Refund (${order.referenceCode})`,
            description: `Full escrow refund for cancelled Farm Shop order ${order.referenceCode}`,
            iconKind: 'refund',
            assetLabel: order.referenceCode,
            breakdownRows: [
              {
                label: 'Escrow Refund',
                value: formatNairaKobo(order.totalKobo),
                tone: 'success',
              },
            ],
            metadata: {
              shopOrderId: order.id,
              referenceCode: order.referenceCode,
            },
          },
          transactionClient,
        );

        const updatedOrder = await transactionClient.shopOrder.update({
          where: { id: order.id },
          data: {
            status: ShopOrderLifecycleStatus.CANCELLED,
            cancelledAt: new Date(),
          },
          include: { items: { orderBy: { createdAt: 'asc' } } },
        });

        return {
          order: updatedOrder,
          refundReference,
          walletAvailableBalanceKobo: Number(
            refundResult.userWallet.availableBalanceKobo,
          ),
        };
      },
      INTERACTIVE_TX_OPTIONS,
    );

    return {
      order: serializeShopOrder(outcome.order),
      settlementOrRefundReference: outcome.refundReference,
      walletAvailableBalanceKobo: outcome.walletAvailableBalanceKobo,
    };
  }

  public async updateOrderStatus(
    actorUser: AuthenticatedUser,
    orderId: string,
    input: UpdateShopOrderStatusInput,
  ): Promise<ShopOrderMutationResult> {
    const targetStatus = input.status as unknown as ShopOrderLifecycleStatus;

    if (
      targetStatus === ShopOrderLifecycleStatus.PLACED ||
      targetStatus === ShopOrderLifecycleStatus.CANCELLED
    ) {
      throw new BadRequestException({
        error: 'INVALID_TARGET_STATUS',
        message: 'Use the cancel endpoint to cancel orders.',
      });
    }

    const isOperationsUser =
      actorUser.role === SharedUserRole.ADMIN ||
      actorUser.role === SharedUserRole.FARM_OPS;

    const outcome = await this.prismaService.$transaction(
      async (transactionClient) => {
        const order = await transactionClient.shopOrder.findFirst({
          where: { OR: [{ id: orderId }, { referenceCode: orderId }] },
          include: { items: { orderBy: { createdAt: 'asc' } } },
        });

        if (!order) {
          throw new NotFoundException({
            error: 'SHOP_ORDER_NOT_FOUND',
            message: 'Shop order not found',
          });
        }

        const isSingleSellerOwner =
          order.items.length > 0 &&
          order.items.every((item) => item.sellerUserId === actorUser.id);

        if (!isOperationsUser) {
          if (
            !isSingleSellerOwner ||
            targetStatus === ShopOrderLifecycleStatus.DELIVERED
          ) {
            throw new ForbiddenException({
              error: 'FORBIDDEN_ORDER_UPDATE',
              message:
                'Only platform operations or an authorized single seller advancing dispatch can perform this status update.',
            });
          }
        }

        const allowedTransitions: Record<
          ShopOrderLifecycleStatus,
          ShopOrderLifecycleStatus[]
        > = {
          [ShopOrderLifecycleStatus.PLACED]: [
            ShopOrderLifecycleStatus.PACKED,
            ShopOrderLifecycleStatus.IN_TRANSIT,
            ShopOrderLifecycleStatus.DELIVERED,
          ],
          [ShopOrderLifecycleStatus.PACKED]: [
            ShopOrderLifecycleStatus.IN_TRANSIT,
            ShopOrderLifecycleStatus.DELIVERED,
          ],
          [ShopOrderLifecycleStatus.IN_TRANSIT]: [
            ShopOrderLifecycleStatus.DELIVERED,
          ],
          [ShopOrderLifecycleStatus.DELIVERED]: [],
          [ShopOrderLifecycleStatus.CANCELLED]: [],
        };

        if (!allowedTransitions[order.status].includes(targetStatus)) {
          throw new ConflictException({
            error: 'INVALID_ORDER_TRANSITION',
            message: `Cannot transition order from ${order.status} to ${targetStatus}.`,
          });
        }

        const now = new Date();
        await transactionClient.shopOrder.update({
          where: { id: order.id },
          data: {
            status: targetStatus,
            ...(targetStatus === ShopOrderLifecycleStatus.PACKED
              ? { packedAt: order.packedAt ?? now }
              : {}),
            ...(targetStatus === ShopOrderLifecycleStatus.IN_TRANSIT
              ? {
                  packedAt: order.packedAt ?? now,
                  dispatchedAt: order.dispatchedAt ?? now,
                }
              : {}),
            ...(targetStatus === ShopOrderLifecycleStatus.DELIVERED
              ? {
                  packedAt: order.packedAt ?? now,
                  dispatchedAt: order.dispatchedAt ?? now,
                  deliveredAt: now,
                }
              : {}),
          },
        });

        let settlementReference: string | null = null;
        if (targetStatus === ShopOrderLifecycleStatus.DELIVERED) {
          settlementReference = await this.settleOrderEscrow(
            transactionClient,
            order.id,
          );
        }

        const [hydratedOrder, buyerWallet] = await Promise.all([
          transactionClient.shopOrder.findUniqueOrThrow({
            where: { id: order.id },
            include: { items: { orderBy: { createdAt: 'asc' } } },
          }),
          transactionClient.wallet.findUnique({
            where: { userId: order.buyerUserId },
          }),
        ]);

        return {
          order: hydratedOrder,
          settlementReference,
          walletAvailableBalanceKobo: Number(
            buyerWallet?.availableBalanceKobo ?? 0n,
          ),
        };
      },
      INTERACTIVE_TX_OPTIONS,
    );

    return {
      order: serializeShopOrder(outcome.order),
      settlementOrRefundReference: outcome.settlementReference,
      walletAvailableBalanceKobo: outcome.walletAvailableBalanceKobo,
    };
  }
}

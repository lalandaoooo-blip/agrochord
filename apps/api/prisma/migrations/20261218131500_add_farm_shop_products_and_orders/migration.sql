-- CreateEnum
CREATE TYPE "ShopCatalogCategory" AS ENUM ('EGGS', 'MEAT', 'GRAINS', 'OILS');

-- CreateEnum
CREATE TYPE "ShopOriginType" AS ENUM ('HARVEST', 'PROCESSED', 'OTHER');

-- CreateEnum
CREATE TYPE "ShopFulfillmentMode" AS ENUM ('AGROCHORD', 'PICKUP');

-- CreateEnum
CREATE TYPE "ShopProductStatus" AS ENUM ('ACTIVE', 'PAUSED', 'SOLD_OUT');

-- CreateEnum
CREATE TYPE "ShopShippingTier" AS ENUM ('STANDARD', 'EXPRESS');

-- CreateEnum
CREATE TYPE "ShopCheckoutMethod" AS ENUM ('WALLET', 'CARD_TRANSFER');

-- CreateEnum
CREATE TYPE "ShopOrderLifecycleStatus" AS ENUM ('PLACED', 'PACKED', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED');

-- CreateTable
CREATE TABLE "ShopProduct" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "sellerUserId" TEXT,
    "holdingId" TEXT,
    "name" TEXT NOT NULL,
    "packLabel" TEXT NOT NULL,
    "category" "ShopCatalogCategory" NOT NULL,
    "origin" "ShopOriginType" NOT NULL DEFAULT 'HARVEST',
    "sourceLabel" TEXT NOT NULL,
    "priceKobo" BIGINT NOT NULL,
    "stockCount" INTEGER NOT NULL,
    "deliveryMode" "ShopFulfillmentMode" NOT NULL DEFAULT 'AGROCHORD',
    "status" "ShopProductStatus" NOT NULL DEFAULT 'ACTIVE',
    "imageKey" TEXT NOT NULL,
    "galleryImageKeys" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "sellerName" TEXT NOT NULL,
    "sellerLocation" TEXT NOT NULL,
    "sellerFarmName" TEXT NOT NULL,
    "sellerVerifiedLabel" TEXT NOT NULL,
    "sellerRating" TEXT NOT NULL DEFAULT '4.8',
    "sellerPhoneDisplay" TEXT NOT NULL,
    "sellerAvatarImageKey" TEXT NOT NULL,
    "harvestedLabel" TEXT NOT NULL DEFAULT 'today',
    "packedLabel" TEXT NOT NULL DEFAULT 'today',
    "batchId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ShopProduct_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ShopOrder" (
    "id" TEXT NOT NULL,
    "referenceCode" TEXT NOT NULL,
    "idempotencyReference" TEXT,
    "buyerUserId" TEXT NOT NULL,
    "subtotalKobo" BIGINT NOT NULL,
    "deliveryFeeKobo" BIGINT NOT NULL,
    "totalKobo" BIGINT NOT NULL,
    "deliveryOption" "ShopShippingTier" NOT NULL,
    "paymentMethod" "ShopCheckoutMethod" NOT NULL DEFAULT 'WALLET',
    "status" "ShopOrderLifecycleStatus" NOT NULL DEFAULT 'PLACED',
    "deliveryStreet" TEXT NOT NULL,
    "deliveryRegion" TEXT NOT NULL,
    "recipientPhone" TEXT,
    "notes" TEXT,
    "escrowSettledAt" TIMESTAMP(3),
    "packedAt" TIMESTAMP(3),
    "dispatchedAt" TIMESTAMP(3),
    "deliveredAt" TIMESTAMP(3),
    "cancelledAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ShopOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ShopOrderItem" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "sellerUserId" TEXT,
    "productName" TEXT NOT NULL,
    "packLabel" TEXT NOT NULL,
    "imageKey" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "unitPriceKobo" BIGINT NOT NULL,
    "lineTotalKobo" BIGINT NOT NULL,
    "platformFeeKobo" BIGINT NOT NULL,
    "sellerNetKobo" BIGINT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ShopOrderItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ShopProduct_slug_key" ON "ShopProduct"("slug");

-- CreateIndex
CREATE INDEX "ShopProduct_category_status_idx" ON "ShopProduct"("category", "status");

-- CreateIndex
CREATE INDEX "ShopProduct_sellerUserId_status_idx" ON "ShopProduct"("sellerUserId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "ShopOrder_referenceCode_key" ON "ShopOrder"("referenceCode");

-- CreateIndex
CREATE UNIQUE INDEX "ShopOrder_idempotencyReference_key" ON "ShopOrder"("idempotencyReference");

-- CreateIndex
CREATE INDEX "ShopOrder_buyerUserId_createdAt_idx" ON "ShopOrder"("buyerUserId", "createdAt");

-- CreateIndex
CREATE INDEX "ShopOrder_status_createdAt_idx" ON "ShopOrder"("status", "createdAt");

-- CreateIndex
CREATE INDEX "ShopOrderItem_orderId_idx" ON "ShopOrderItem"("orderId");

-- CreateIndex
CREATE INDEX "ShopOrderItem_sellerUserId_createdAt_idx" ON "ShopOrderItem"("sellerUserId", "createdAt");

-- AddForeignKey
ALTER TABLE "ShopProduct" ADD CONSTRAINT "ShopProduct_sellerUserId_fkey" FOREIGN KEY ("sellerUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShopProduct" ADD CONSTRAINT "ShopProduct_holdingId_fkey" FOREIGN KEY ("holdingId") REFERENCES "AssetHolding"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShopOrder" ADD CONSTRAINT "ShopOrder_buyerUserId_fkey" FOREIGN KEY ("buyerUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShopOrderItem" ADD CONSTRAINT "ShopOrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "ShopOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShopOrderItem" ADD CONSTRAINT "ShopOrderItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "ShopProduct"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShopOrderItem" ADD CONSTRAINT "ShopOrderItem_sellerUserId_fkey" FOREIGN KEY ("sellerUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

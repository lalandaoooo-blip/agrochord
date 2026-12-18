-- CreateEnum
CREATE TYPE "MarketListingStatus" AS ENUM ('OPEN', 'PARTIALLY_FILLED', 'FILLED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "MarketSellerType" AS ENUM ('USER', 'AGROCHORD');

-- CreateEnum
CREATE TYPE "FulfillmentOrderType" AS ENUM ('PROCESSING', 'DELIVERY');

-- CreateEnum
CREATE TYPE "FulfillmentOrderStatus" AS ENUM ('REQUESTED', 'IN_PROGRESS', 'READY', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "DeliveryTierType" AS ENUM ('STANDARD', 'EXPRESS');

-- AlterTable
ALTER TABLE "Asset" ADD COLUMN     "isInfiniteSupply" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "AssetHolding" ADD COLUMN     "leaseYears" INTEGER,
ADD COLUMN     "maturedAt" TIMESTAMP(3),
ADD COLUMN     "purchaseReference" TEXT,
ADD COLUMN     "soldQuantity" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "MarketListing" (
    "id" TEXT NOT NULL,
    "holdingId" TEXT NOT NULL,
    "sellerUserId" TEXT NOT NULL,
    "assetId" TEXT NOT NULL,
    "originalQuantity" INTEGER NOT NULL,
    "remainingQuantity" INTEGER NOT NULL,
    "unitPriceKobo" BIGINT NOT NULL,
    "channel" TEXT NOT NULL DEFAULT 'MARKET',
    "status" "MarketListingStatus" NOT NULL DEFAULT 'OPEN',
    "cancelledAt" TIMESTAMP(3),
    "filledAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MarketListing_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MarketTrade" (
    "id" TEXT NOT NULL,
    "assetId" TEXT NOT NULL,
    "buyerHoldingId" TEXT NOT NULL,
    "buyerUserId" TEXT NOT NULL,
    "sellerType" "MarketSellerType" NOT NULL,
    "sellerUserId" TEXT,
    "marketListingId" TEXT,
    "quantity" INTEGER NOT NULL,
    "unitPriceKobo" BIGINT NOT NULL,
    "grossAmountKobo" BIGINT NOT NULL,
    "feeAmountKobo" BIGINT NOT NULL,
    "sellerNetAmountKobo" BIGINT NOT NULL,
    "reference" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MarketTrade_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FulfillmentOrder" (
    "id" TEXT NOT NULL,
    "holdingId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" "FulfillmentOrderType" NOT NULL,
    "status" "FulfillmentOrderStatus" NOT NULL DEFAULT 'REQUESTED',
    "optionId" TEXT,
    "optionLabel" TEXT,
    "deliveryTier" "DeliveryTierType",
    "recipientName" TEXT,
    "recipientPhone" TEXT,
    "deliveryAddress" TEXT,
    "deliveryState" TEXT,
    "feePaidKobo" BIGINT NOT NULL,
    "reference" TEXT NOT NULL,
    "notes" TEXT,
    "timelineJson" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FulfillmentOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "YieldPayout" (
    "id" TEXT NOT NULL,
    "holdingId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "amountKobo" BIGINT NOT NULL,
    "cycleIndex" INTEGER NOT NULL DEFAULT 1,
    "reference" TEXT NOT NULL,
    "description" TEXT,
    "paidAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "YieldPayout_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MarketListing_assetId_status_createdAt_idx" ON "MarketListing"("assetId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "MarketListing_sellerUserId_status_idx" ON "MarketListing"("sellerUserId", "status");

-- CreateIndex
CREATE INDEX "MarketListing_holdingId_status_idx" ON "MarketListing"("holdingId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "MarketTrade_reference_key" ON "MarketTrade"("reference");

-- CreateIndex
CREATE INDEX "MarketTrade_assetId_createdAt_idx" ON "MarketTrade"("assetId", "createdAt");

-- CreateIndex
CREATE INDEX "MarketTrade_buyerUserId_createdAt_idx" ON "MarketTrade"("buyerUserId", "createdAt");

-- CreateIndex
CREATE INDEX "MarketTrade_sellerUserId_createdAt_idx" ON "MarketTrade"("sellerUserId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "FulfillmentOrder_reference_key" ON "FulfillmentOrder"("reference");

-- CreateIndex
CREATE INDEX "FulfillmentOrder_holdingId_createdAt_idx" ON "FulfillmentOrder"("holdingId", "createdAt");

-- CreateIndex
CREATE INDEX "FulfillmentOrder_userId_status_idx" ON "FulfillmentOrder"("userId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "YieldPayout_reference_key" ON "YieldPayout"("reference");

-- CreateIndex
CREATE INDEX "YieldPayout_holdingId_cycleIndex_idx" ON "YieldPayout"("holdingId", "cycleIndex");

-- CreateIndex
CREATE INDEX "YieldPayout_userId_paidAt_idx" ON "YieldPayout"("userId", "paidAt");

-- CreateIndex
CREATE UNIQUE INDEX "AssetHolding_purchaseReference_key" ON "AssetHolding"("purchaseReference");

-- AddForeignKey
ALTER TABLE "MarketListing" ADD CONSTRAINT "MarketListing_holdingId_fkey" FOREIGN KEY ("holdingId") REFERENCES "AssetHolding"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MarketListing" ADD CONSTRAINT "MarketListing_sellerUserId_fkey" FOREIGN KEY ("sellerUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MarketListing" ADD CONSTRAINT "MarketListing_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "Asset"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MarketTrade" ADD CONSTRAINT "MarketTrade_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "Asset"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MarketTrade" ADD CONSTRAINT "MarketTrade_buyerHoldingId_fkey" FOREIGN KEY ("buyerHoldingId") REFERENCES "AssetHolding"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MarketTrade" ADD CONSTRAINT "MarketTrade_buyerUserId_fkey" FOREIGN KEY ("buyerUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MarketTrade" ADD CONSTRAINT "MarketTrade_sellerUserId_fkey" FOREIGN KEY ("sellerUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MarketTrade" ADD CONSTRAINT "MarketTrade_marketListingId_fkey" FOREIGN KEY ("marketListingId") REFERENCES "MarketListing"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FulfillmentOrder" ADD CONSTRAINT "FulfillmentOrder_holdingId_fkey" FOREIGN KEY ("holdingId") REFERENCES "AssetHolding"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FulfillmentOrder" ADD CONSTRAINT "FulfillmentOrder_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "YieldPayout" ADD CONSTRAINT "YieldPayout_holdingId_fkey" FOREIGN KEY ("holdingId") REFERENCES "AssetHolding"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "YieldPayout" ADD CONSTRAINT "YieldPayout_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- CreateEnum
CREATE TYPE "AssetRiskLevel" AS ENUM ('LOW', 'MEDIUM', 'HIGH');

-- CreateEnum
CREATE TYPE "WalletType" AS ENUM ('USER', 'SYSTEM');

-- CreateEnum
CREATE TYPE "WalletTransactionKind" AS ENUM ('TOP_UP', 'WITHDRAWAL', 'LAND_SUBSCRIPTION', 'LAND_RENEWAL', 'LAND_UPGRADE', 'ASSET_PURCHASE', 'ASSET_SALE', 'YIELD_PAYOUT', 'SHOP_ORDER', 'REFUND', 'ADJUSTMENT');

-- CreateEnum
CREATE TYPE "WalletTransactionStatus" AS ENUM ('PENDING', 'SUCCESSFUL', 'FAILED', 'REVERSED');

-- AlterEnum
BEGIN;
CREATE TYPE "AssetCategory_new" AS ENUM ('LIVESTOCK', 'CROP', 'PLANTATION', 'LAND');
ALTER TABLE "Asset" ALTER COLUMN "category" TYPE "AssetCategory_new" USING ("category"::text::"AssetCategory_new");
ALTER TYPE "AssetCategory" RENAME TO "AssetCategory_old";
ALTER TYPE "AssetCategory_new" RENAME TO "AssetCategory";
DROP TYPE "public"."AssetCategory_old";
COMMIT;

-- AlterTable
ALTER TABLE "Asset" ADD COLUMN     "changePercentBps" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "cycleLabel" TEXT NOT NULL DEFAULT 'Growth cycle',
ADD COLUMN     "cycleValue" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "earlyExitPolicy" TEXT,
ADD COLUMN     "imageKey" TEXT NOT NULL DEFAULT 'asset-farmland',
ADD COLUMN     "isCoreLaunch" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "locationLabel" TEXT NOT NULL DEFAULT 'Managed farm',
ADD COLUMN     "locationValue" TEXT NOT NULL DEFAULT 'Ogun & Oyo Farms',
ADD COLUMN     "plantableExamples" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "priceCompositionJson" JSONB,
ADD COLUMN     "priceSuffix" TEXT,
ADD COLUMN     "priceUpdatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "regionTag" TEXT,
ADD COLUMN     "returnLabel" TEXT NOT NULL DEFAULT 'Expected return',
ADD COLUMN     "returnValue" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "riskLevel" "AssetRiskLevel" NOT NULL DEFAULT 'LOW',
ADD COLUMN     "slug" TEXT NOT NULL,
ADD COLUMN     "sparklinePointsJson" JSONB,
ADD COLUMN     "subcategory" TEXT NOT NULL DEFAULT 'General',
ADD COLUMN     "subtitle" TEXT,
ADD COLUMN     "tagline" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "treesPerUnit" INTEGER,
ADD COLUMN     "unitAreaSqm" INTEGER;

-- AlterTable
ALTER TABLE "LandPlan" ADD COLUMN     "areaSqm" INTEGER NOT NULL DEFAULT 200,
ADD COLUMN     "description" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "sortOrder" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "LandSubscription" ADD COLUMN     "autoRenew" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "cancelledAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "LedgerTransaction" ADD COLUMN     "assetLabel" TEXT,
ADD COLUMN     "breakdownJson" JSONB,
ADD COLUMN     "feeKobo" BIGINT NOT NULL DEFAULT 0,
ADD COLUMN     "grossAmountKobo" BIGINT NOT NULL DEFAULT 0,
ADD COLUMN     "iconKind" TEXT NOT NULL DEFAULT 'top_up',
ADD COLUMN     "kind" "WalletTransactionKind" NOT NULL DEFAULT 'ADJUSTMENT',
ADD COLUMN     "netAmountKobo" BIGINT NOT NULL DEFAULT 0,
ADD COLUMN     "status" "WalletTransactionStatus" NOT NULL DEFAULT 'SUCCESSFUL',
ADD COLUMN     "title" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "Wallet" ADD COLUMN     "accountCode" TEXT,
ADD COLUMN     "type" "WalletType" NOT NULL DEFAULT 'USER',
ALTER COLUMN "userId" DROP NOT NULL;

-- CreateTable
CREATE TABLE "BankAccount" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "bankCode" TEXT NOT NULL,
    "bankName" TEXT NOT NULL,
    "shortCode" TEXT NOT NULL,
    "accentColor" TEXT NOT NULL,
    "accountNumber" TEXT NOT NULL,
    "maskedAccountNumber" TEXT NOT NULL,
    "accountHolderName" TEXT NOT NULL,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "paystackRecipientCode" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BankAccount_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AssetPriceSnapshot" (
    "id" TEXT NOT NULL,
    "assetId" TEXT NOT NULL,
    "previousPriceKobo" BIGINT NOT NULL,
    "updatedPriceKobo" BIGINT NOT NULL,
    "reason" TEXT NOT NULL,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AssetPriceSnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "BankAccount_userId_isDefault_idx" ON "BankAccount"("userId", "isDefault");

-- CreateIndex
CREATE UNIQUE INDEX "BankAccount_userId_bankCode_accountNumber_key" ON "BankAccount"("userId", "bankCode", "accountNumber");

-- CreateIndex
CREATE INDEX "AssetPriceSnapshot_assetId_recordedAt_idx" ON "AssetPriceSnapshot"("assetId", "recordedAt");

-- CreateIndex
CREATE UNIQUE INDEX "Asset_slug_key" ON "Asset"("slug");

-- CreateIndex
CREATE INDEX "Asset_category_isActive_idx" ON "Asset"("category", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "Wallet_accountCode_key" ON "Wallet"("accountCode");

-- AddForeignKey
ALTER TABLE "BankAccount" ADD CONSTRAINT "BankAccount_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssetPriceSnapshot" ADD CONSTRAINT "AssetPriceSnapshot_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "Asset"("id") ON DELETE CASCADE ON UPDATE CASCADE;

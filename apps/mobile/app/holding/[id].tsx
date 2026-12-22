import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { formatNaira, HoldingStatus } from '@agrochord/types';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Clock,
  Info,
  ShieldAlert,
  Sprout,
} from 'lucide-react-native';
import { Fragment } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HoldingDetailTopBar } from '@/components/portfolio/holding-detail-top-bar';
import { HoldingInvestmentDetailsCard } from '@/components/portfolio/holding-investment-details-card';
import { HoldingPerformanceCard } from '@/components/portfolio/holding-performance-card';
import { ASSET_IMAGES } from '@/constants/asset-images';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { useHoldingDetail } from '@/hooks/use-holding-detail';

function createHoldingDetailScreenStyles(colors: AgrochordThemeColors) {
  return {
    screenContainer: {
      flex: 1,
      backgroundColor: colors.brandForest,
    },
    sheetBody: {
      flex: 1,
      backgroundColor: colors.background,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      overflow: 'hidden' as const,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      paddingBottom: AGROCHORD_SPACING.lg,
    },
    heroImageFrame: {
      position: 'relative' as const,
      width: '100%' as const,
      height: 204,
      overflow: 'hidden' as const,
      backgroundColor: colors.surfaceSecondary,
    },
    heroImage: {
      width: '100%' as const,
      height: '100%' as const,
    },
    statusBadge: {
      position: 'absolute' as const,
      left: AGROCHORD_SPACING.sm,
      bottom: AGROCHORD_SPACING.sm,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 5,
      backgroundColor: colors.surface,
      paddingHorizontal: AGROCHORD_SPACING.sm,
      paddingVertical: 5,
      borderRadius: AGROCHORD_RADII.pill,
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.16)',
    },
    statusBadgeText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 15,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.success,
    },
    contentBody: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.md,
    },
    titlePriceRow: {
      flexDirection: 'row' as const,
      alignItems: 'flex-start' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    titleColumn: {
      flex: 1,
      gap: 3,
    },
    holdingTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xl,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xl,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      letterSpacing: -0.3,
    },
    holdingTagline: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 17,
      color: colors.textSecondary,
    },
    priceColumn: {
      alignItems: 'flex-end' as const,
      gap: 2,
    },
    priceValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xl,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xl,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    deltaRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 3,
    },
    deltaPositive: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.success,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    deltaNegative: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.error,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    metricsStrip: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      backgroundColor: colors.surfaceSecondary,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      paddingVertical: AGROCHORD_SPACING.md - 2,
      paddingHorizontal: AGROCHORD_SPACING.xs,
    },
    metricCell: {
      flex: 1,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: 2,
      paddingHorizontal: 4,
    },
    metricDivider: {
      width: 1,
      height: 30,
      backgroundColor: colors.border,
    },
    metricValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    metricLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xs + 1,
      color: colors.textSecondary,
    },
    noticeBanner: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm + 2,
      backgroundColor: colors.successSoft,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      padding: AGROCHORD_SPACING.md,
    },
    noticeIconBadge: {
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: colors.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    noticeText: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 18,
      color: colors.textPrimary,
    },
    warnBanner: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm + 2,
      backgroundColor: colors.warningSoft,
      borderRadius: AGROCHORD_RADII.lg,
      padding: AGROCHORD_SPACING.md,
    },
    lossBanner: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm + 2,
      backgroundColor: colors.errorSoft,
      borderRadius: AGROCHORD_RADII.lg,
      padding: AGROCHORD_SPACING.md,
    },
    contextualCard: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.sm,
    },
    contextualTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    contextualSubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      color: colors.textSecondary,
    },
    sellButtonDisabled: {
      opacity: 0.5,
    },
    bottomBarSafeArea: {
      backgroundColor: colors.background,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xs,
      paddingBottom: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.xs + 2,
    },
    secondaryActionButton: {
      backgroundColor: colors.surfaceSecondary,
      borderRadius: AGROCHORD_RADII.pill,
      borderWidth: 1,
      borderColor: colors.border,
      paddingVertical: AGROCHORD_SPACING.sm + 3,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    secondaryActionButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    sellButton: {
      backgroundColor: colors.primary,
      borderRadius: AGROCHORD_RADII.pill,
      paddingVertical: AGROCHORD_SPACING.sm + 5,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    sellButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
  };
}

export default function HoldingDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();
  const screenStyles = useThemedStyles(createHoldingDetailScreenStyles);
  const {
    holding,
    rawHolding,
    selectedTimeframe,
    setSelectedTimeframe,
    activePerformance,
    isCancellingListing,
    cancelOpenListing,
  } = useHoldingDetail(id);

  const isReady = holding.status === 'Ready';
  const isLossEvent = holding.status === 'Loss Event';
  const isMinorDelay = holding.status === 'Minor Delay';
  const isListed = rawHolding?.status === HoldingStatus.LISTED_FOR_SALE;
  const isInFulfillment =
    rawHolding?.status === HoldingStatus.PROCESSING_REQUESTED ||
    rawHolding?.status === HoldingStatus.DELIVERY_REQUESTED;
  const isClosed =
    rawHolding?.status === HoldingStatus.SOLD ||
    rawHolding?.status === HoldingStatus.DELIVERED;

  const handleCancelListing = async () => {
    try {
      await cancelOpenListing();
      Alert.alert(
        'Listing Cancelled',
        'Your remaining units have been returned to matured status.',
      );
    } catch (error) {
      Alert.alert(
        'Unable to Cancel',
        error instanceof Error ? error.message : 'Could not cancel listing.',
      );
    }
  };

  return (
    <View style={screenStyles.screenContainer}>
      <StatusBar style="light" />
      <HoldingDetailTopBar onPressBack={() => router.back()} />

      <View style={screenStyles.sheetBody}>
        <ScrollView
          style={screenStyles.scrollView}
          contentContainerStyle={screenStyles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={screenStyles.heroImageFrame}>
            <Image
              source={ASSET_IMAGES[holding.imageKey]}
              style={screenStyles.heroImage}
              contentFit="cover"
            />
            <View style={screenStyles.statusBadge}>
              {isReady ? (
                <CheckCircle2
                  color={colors.success}
                  size={14}
                  strokeWidth={2.4}
                />
              ) : isMinorDelay ? (
                <Clock color={colors.warning} size={14} strokeWidth={2.4} />
              ) : isLossEvent ? (
                <ShieldAlert
                  color={colors.error}
                  size={14}
                  strokeWidth={2.4}
                />
              ) : (
                <Sprout color={colors.success} size={14} strokeWidth={2.4} />
              )}
              <Text style={screenStyles.statusBadgeText}>{holding.status}</Text>
            </View>
          </View>

          <View style={screenStyles.contentBody}>
            <View style={screenStyles.titlePriceRow}>
              <View style={screenStyles.titleColumn}>
                <Text style={screenStyles.holdingTitle}>{holding.title}</Text>
                <Text style={screenStyles.holdingTagline}>
                  {holding.categoryLabel} · {holding.subtitle}
                </Text>
              </View>

              <View style={screenStyles.priceColumn}>
                <Text selectable style={screenStyles.priceValue}>
                  {formatNaira(holding.currentValueKobo).replace('.00', '')}
                </Text>
                {holding.changePercent !== 0 ? (
                  <View style={screenStyles.deltaRow}>
                    {holding.changePercent > 0 ? (
                      <ArrowUp
                        color={colors.success}
                        size={13}
                        strokeWidth={2.6}
                      />
                    ) : (
                      <ArrowDown
                        color={colors.error}
                        size={13}
                        strokeWidth={2.6}
                      />
                    )}
                    <Text
                      style={
                        holding.changePercent > 0
                          ? screenStyles.deltaPositive
                          : screenStyles.deltaNegative
                      }
                    >
                      {holding.changePercent > 0 ? '+' : ''}
                      {holding.changePercent.toFixed(1)}%
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>

            <View style={screenStyles.metricsStrip}>
              {holding.metrics.map((metric, metricIndex) => (
                <Fragment key={metric.label}>
                  {metricIndex > 0 ? (
                    <View style={screenStyles.metricDivider} />
                  ) : null}
                  <View style={screenStyles.metricCell}>
                    <Text
                      selectable
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      minimumFontScale={0.8}
                      style={screenStyles.metricValue}
                    >
                      {metric.value}
                    </Text>
                    <Text numberOfLines={1} style={screenStyles.metricLabel}>
                      {metric.label}
                    </Text>
                  </View>
                </Fragment>
              ))}
            </View>

            <HoldingPerformanceCard
              activePerformance={activePerformance}
              selectedTimeframe={selectedTimeframe}
              onSelectTimeframe={setSelectedTimeframe}
            />

            <HoldingInvestmentDetailsCard holding={holding} />

            {holding.delayNotice ? (
              <View style={screenStyles.warnBanner}>
                <Clock color={colors.warning} size={18} />
                <Text style={screenStyles.noticeText}>
                  {holding.delayNotice}
                </Text>
              </View>
            ) : null}

            {holding.refundDueLabel ? (
              <View style={screenStyles.lossBanner}>
                <ShieldAlert color={colors.error} size={18} />
                <Text style={screenStyles.noticeText}>
                  {holding.refundDueLabel}
                </Text>
              </View>
            ) : null}

            {holding.eggBalance !== undefined ? (
              <Pressable
                onPress={() =>
                  router.push({
                    pathname: '/eggs/[id]',
                    params: { id: holding.id },
                  })
                }
                style={screenStyles.contextualCard}
              >
                <View>
                  <Text style={screenStyles.contextualTitle}>
                    Egg Dashboard · {holding.eggBalance.toLocaleString()} eggs
                  </Text>
                  <Text style={screenStyles.contextualSubtitle}>
                    Sell, process into egg powder, or request delivery
                  </Text>
                </View>
                <ArrowRight color={colors.primary} size={18} />
              </Pressable>
            ) : null}

            {holding.totalPayoutsKobo !== undefined ? (
              <Pressable
                onPress={() => router.push('/returns')}
                style={screenStyles.contextualCard}
              >
                <View>
                  <Text style={screenStyles.contextualTitle}>
                    Yearly Returns ·{' '}
                    {formatNaira(holding.totalPayoutsKobo).replace('.00', '')}{' '}
                    paid
                  </Text>
                  <Text style={screenStyles.contextualSubtitle}>
                    Next harvest: {holding.nextHarvestLabel ?? 'Mar 2027'}
                  </Text>
                </View>
                <ArrowRight color={colors.primary} size={18} />
              </Pressable>
            ) : null}

            <View style={screenStyles.noticeBanner}>
              <View style={screenStyles.noticeIconBadge}>
                <Info
                  color={colors.textOnPrimary}
                  size={14}
                  strokeWidth={2.5}
                />
              </View>
              <Text style={screenStyles.noticeText}>{holding.careNotice}</Text>
            </View>
          </View>
        </ScrollView>

        <SafeAreaView edges={['bottom']} style={screenStyles.bottomBarSafeArea}>
          {isListed ? (
            <Pressable
              disabled={isCancellingListing}
              onPress={handleCancelListing}
              style={screenStyles.sellButton}
            >
              <Text style={screenStyles.sellButtonText}>
                {isCancellingListing ? 'Cancelling...' : 'Cancel Open Listing'}
              </Text>
            </Pressable>
          ) : isInFulfillment ? (
            <Pressable
              onPress={() =>
                router.push({
                  pathname: '/process/status/[id]',
                  params: {
                    id: holding.id,
                    product:
                      rawHolding?.latestFulfillmentOrder?.optionLabel ??
                      'Fulfillment Order',
                  },
                })
              }
              style={screenStyles.sellButton}
            >
              <Text style={screenStyles.sellButtonText}>Track Fulfillment</Text>
            </Pressable>
          ) : isClosed ? (
            <View style={screenStyles.secondaryActionButton}>
              <Text style={screenStyles.secondaryActionButtonText}>
                {rawHolding?.status === HoldingStatus.SOLD
                  ? 'Holding Sold'
                  : 'Delivered'}
              </Text>
            </View>
          ) : (
            <>
              {isReady ? (
                <Pressable
                  onPress={() =>
                    router.push({
                      pathname: '/process/[id]',
                      params: { id: holding.id },
                    })
                  }
                  style={screenStyles.secondaryActionButton}
                >
                  <Text style={screenStyles.secondaryActionButtonText}>
                    Process Before Selling
                  </Text>
                </Pressable>
              ) : null}

              <Pressable
                disabled={isLossEvent}
                onPress={() =>
                  router.push({
                    pathname: '/sell/[id]',
                    params: { id: holding.id },
                  })
                }
                style={[
                  screenStyles.sellButton,
                  isLossEvent ? screenStyles.sellButtonDisabled : null,
                ]}
              >
                <Text style={screenStyles.sellButtonText}>
                  {isLossEvent
                    ? 'Refund in Progress'
                    : isReady
                      ? 'Sell or Fulfill'
                      : 'Sell'}
                </Text>
              </Pressable>
            </>
          )}
        </SafeAreaView>
      </View>
    </View>
  );
}

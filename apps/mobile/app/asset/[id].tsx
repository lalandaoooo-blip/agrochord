import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { type AssetDetailTab, formatNaira } from '@agrochord/types';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  ArrowRight,
  BarChart2,
  Calendar,
  MapPin,
  ShieldCheck,
} from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AssetAuditTrailPanel } from '@/components/asset-detail/asset-audit-trail-panel';
import { AssetDetailTopBar } from '@/components/asset-detail/asset-detail-top-bar';
import { AssetOverviewPanel } from '@/components/asset-detail/asset-overview-panel';
import { AssetPriceChartPanel } from '@/components/asset-detail/asset-price-chart-panel';
import { ASSET_IMAGES } from '@/constants/asset-images';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { useAssetDetail } from '@/hooks/use-asset-detail';

interface DetailTabOption {
  key: AssetDetailTab;
  label: string;
}

const ASSET_DETAIL_TABS: readonly DetailTabOption[] = [
  { key: 'overview', label: 'Overview' },
  { key: 'chart', label: 'Price Chart' },
  { key: 'audit', label: 'Audit Trail' },
];

const LAND_DETAIL_TABS: readonly DetailTabOption[] = [
  { key: 'overview', label: 'Overview' },
  { key: 'audit', label: 'Audit Trail' },
];

function createAssetDetailStyles(colors: AgrochordThemeColors) {
  return {
    screenContainer: {
      flex: 1,
      backgroundColor: colors.brandForest,
    },
    sheetBody: {
      flex: 1,
      backgroundColor: colors.surface,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      overflow: 'hidden' as const,
    },
    scrollContent: {
      paddingBottom: AGROCHORD_SPACING.xl,
    },
    heroImageFrame: {
      position: 'relative' as const,
      width: '100%' as const,
      height: 204,
      overflow: 'hidden' as const,
      backgroundColor: colors.surfaceSecondary,
    },
    contentBody: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.md,
    },
    heroImage: {
      width: '100%' as const,
      height: '100%' as const,
    },
    riskBadge: {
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
    riskBadgeText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 15,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.success,
    },
    riskBadgeMediumText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 15,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.warning,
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
    assetTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xl,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xl,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      letterSpacing: -0.3,
    },
    assetTagline: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 17,
      color: colors.textSecondary,
    },
    priceColumn: {
      alignItems: 'flex-end' as const,
      gap: 2,
    },
    priceLine: {
      flexDirection: 'row' as const,
      alignItems: 'baseline' as const,
      gap: 2,
    },
    priceValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xl,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xl,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    priceSuffix: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      color: colors.textMuted,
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
      paddingVertical: AGROCHORD_SPACING.xs + 2,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
    },
    metricCell: {
      flex: 1,
      alignItems: 'center' as const,
      gap: 3,
      paddingHorizontal: AGROCHORD_SPACING.xxs,
    },
    metricDivider: {
      width: StyleSheet.hairlineWidth,
      height: 36,
      backgroundColor: colors.border,
    },
    metricValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      textAlign: 'center' as const,
    },
    metricLabel: {
      fontSize: 11,
      lineHeight: 14,
      color: colors.textMuted,
      textAlign: 'center' as const,
    },
    tabTrack: {
      flexDirection: 'row' as const,
      backgroundColor: colors.surfaceSecondary,
      borderRadius: AGROCHORD_RADII.pill,
      padding: 4,
      gap: 4,
    },
    tabButton: {
      flex: 1,
      paddingVertical: AGROCHORD_SPACING.xs + 1,
      borderRadius: AGROCHORD_RADII.pill,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    tabButtonActive: {
      backgroundColor: colors.primary,
    },
    tabButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: colors.textSecondary,
    },
    tabButtonTextActive: {
      color: colors.textOnPrimary,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
    },
    bottomSafeArea: {
      backgroundColor: colors.surface,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.sm,
      paddingBottom: AGROCHORD_SPACING.xs,
    },
    ctaButton: {
      backgroundColor: colors.primary,
      borderRadius: AGROCHORD_RADII.pill,
      paddingVertical: AGROCHORD_SPACING.sm + 3,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    ctaText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
  };
}

export default function AssetDetailsScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const { colors } = useAppTheme();
  const detailStyles = useThemedStyles(createAssetDetailStyles);

  const assetId = typeof id === 'string' ? id : 'cattle';
  const {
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
  } = useAssetDetail(assetId);

  const isLandPlan = asset.category === 'Land';
  const isPlantation = asset.category === 'Plantations';
  const tabOptions = isLandPlan ? LAND_DETAIL_TABS : ASSET_DETAIL_TABS;
  const resolvedTab: AssetDetailTab =
    isLandPlan && activeTab === 'chart' ? 'overview' : activeTab;

  const isPositive = activeSeries.changePercent >= 0;
  const isMediumRisk = asset.riskLevel === 'Medium Risk';

  const handlePressPrimaryCta = () => {
    router.push({
      pathname: '/buy/[id]',
      params: { id: asset.id },
    });
  };

  return (
    <View style={detailStyles.screenContainer}>
      <StatusBar style="light" />

      <AssetDetailTopBar
        title={
          isLandPlan
            ? 'Plot Details'
            : isPlantation
              ? 'Plantation Details'
              : 'Asset Details'
        }
        isBookmarked={isBookmarked}
        onPressBack={() => router.back()}
        onToggleBookmark={toggleBookmark}
      />

      <View style={detailStyles.sheetBody}>
        <ScrollView
          contentContainerStyle={detailStyles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={detailStyles.heroImageFrame}>
            <Image
              source={ASSET_IMAGES[asset.imageKey]}
              style={detailStyles.heroImage}
              contentFit="cover"
            />
            <View style={detailStyles.riskBadge}>
              <ShieldCheck
                color={isMediumRisk ? colors.warning : colors.success}
                size={14}
              />
              <Text
                style={
                  isMediumRisk
                    ? detailStyles.riskBadgeMediumText
                    : detailStyles.riskBadgeText
                }
              >
                {asset.riskLevel}
              </Text>
            </View>
          </View>

          <View style={detailStyles.contentBody}>
            <View style={detailStyles.titlePriceRow}>
              <View style={detailStyles.titleColumn}>
                <Text style={detailStyles.assetTitle}>{asset.name}</Text>
                <Text style={detailStyles.assetTagline}>{asset.tagline}</Text>
              </View>

              <View style={detailStyles.priceColumn}>
                <View style={detailStyles.priceLine}>
                  <Text selectable style={detailStyles.priceValue}>
                    {formatNaira(asset.unitPriceKobo).replace('.00', '')}
                  </Text>
                  {asset.priceSuffix ? (
                    <Text style={detailStyles.priceSuffix}>
                      {asset.priceSuffix}
                    </Text>
                  ) : null}
                </View>

                {isLandPlan ? (
                  <Text style={detailStyles.deltaPositive}>
                    {asset.landCapacityUnits} Land Units
                  </Text>
                ) : isPlantation && asset.treesPerUnit !== undefined ? (
                  <Text style={detailStyles.deltaPositive}>
                    {asset.treesPerUnit} Mature Trees
                  </Text>
                ) : activeSeries.changePercent !== 0 ? (
                  <Text
                    style={
                      isPositive
                        ? detailStyles.deltaPositive
                        : detailStyles.deltaNegative
                    }
                  >
                    {isPositive ? '▲ +' : '▼ '}
                    {activeSeries.changePercent.toFixed(1)}%
                  </Text>
                ) : null}
              </View>
            </View>

            <View style={detailStyles.metricsStrip}>
              <View style={detailStyles.metricCell}>
                <Calendar color={colors.textSecondary} size={16} />
                <Text style={detailStyles.metricValue}>{asset.cycleValue}</Text>
                <Text style={detailStyles.metricLabel}>{asset.cycleLabel}</Text>
              </View>

              <View style={detailStyles.metricDivider} />

              <View style={detailStyles.metricCell}>
                <BarChart2 color={colors.textSecondary} size={16} />
                <Text style={detailStyles.metricValue}>{asset.returnValue}</Text>
                <Text style={detailStyles.metricLabel}>{asset.returnLabel}</Text>
              </View>

              <View style={detailStyles.metricDivider} />

              <View style={detailStyles.metricCell}>
                <MapPin color={colors.textSecondary} size={16} />
                <Text style={detailStyles.metricValue}>
                  {asset.locationValue}
                </Text>
                <Text style={detailStyles.metricLabel}>
                  {asset.locationLabel}
                </Text>
              </View>
            </View>

            <View style={detailStyles.tabTrack}>
              {tabOptions.map((tab) => {
                const isActive = tab.key === resolvedTab;
                return (
                  <Pressable
                    key={tab.key}
                    onPress={() => setActiveTab(tab.key)}
                    style={[
                      detailStyles.tabButton,
                      isActive ? detailStyles.tabButtonActive : null,
                    ]}
                  >
                    <Text
                      style={[
                        detailStyles.tabButtonText,
                        isActive ? detailStyles.tabButtonTextActive : null,
                      ]}
                    >
                      {tab.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {resolvedTab === 'overview' ? (
              <AssetOverviewPanel
                asset={asset}
                activeSeries={activeSeries}
                selectedTimeframe={selectedTimeframe}
                onSelectTimeframe={setSelectedTimeframe}
                onPressSeeChartDetails={() => setActiveTab('chart')}
              />
            ) : null}

            {resolvedTab === 'chart' ? (
              <AssetPriceChartPanel
                asset={asset}
                activeSeries={activeSeries}
                selectedTimeframe={selectedTimeframe}
                onSelectTimeframe={setSelectedTimeframe}
                isPriceAlertEnabled={isPriceAlertEnabled}
                onTogglePriceAlert={togglePriceAlert}
                priceAlertTargetNaira={priceAlertTargetNaira}
                onChangePriceAlertTarget={updatePriceAlertTarget}
                priceAlertDirection={priceAlertDirection}
                onSelectPriceAlertDirection={setPriceAlertDirection}
              />
            ) : null}

            {resolvedTab === 'audit' ? (
              <AssetAuditTrailPanel
                assetName={asset.name}
                entries={asset.auditTrail}
              />
            ) : null}
          </View>
        </ScrollView>
      </View>

      <SafeAreaView edges={['bottom']} style={detailStyles.bottomSafeArea}>
        <Pressable
          onPress={handlePressPrimaryCta}
          style={detailStyles.ctaButton}
        >
          <Text style={detailStyles.ctaText}>{asset.ctaLabel}</Text>
          <ArrowRight color={colors.textOnPrimary} size={18} strokeWidth={2.4} />
        </Pressable>
      </SafeAreaView>
    </View>
  );
}

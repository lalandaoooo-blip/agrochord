import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import type { HoldingOverviewItem } from '@agrochord/types';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { ArrowRight, Briefcase, TrendingUp } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { ASSET_IMAGES } from '@/constants/asset-images';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

interface HoldingsPreviewSectionProps {
  holdings: readonly HoldingOverviewItem[];
}

function createHoldingsStyles(colors: AgrochordThemeColors) {
  return {
    section: {
      gap: AGROCHORD_SPACING.sm,
    },
    headerRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
    },
    titleRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    sectionTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    viewPortfolioButton: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 4,
    },
    viewPortfolioText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xs,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.success,
    },
    holdingCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.sm,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
      boxShadow: '0 2px 8px rgba(16, 61, 43, 0.05)',
    },
    thumbnail: {
      width: 78,
      height: 60,
      borderRadius: AGROCHORD_RADII.sm + 2,
      backgroundColor: colors.surfaceSecondary,
    },
    detailsColumn: {
      flex: 1,
      gap: AGROCHORD_SPACING.xs,
    },
    titleStatusRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    holdingTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    metaRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      flexWrap: 'wrap' as const,
      gap: 4,
    },
    changeText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xs,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.success,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    changeTextNegative: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xs,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.error,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    maturityText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xs,
      color: colors.textSecondary,
    },
    statusPill: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 4,
      backgroundColor: colors.successSoft,
      paddingHorizontal: AGROCHORD_SPACING.sm - 2,
      paddingVertical: 5,
      borderRadius: AGROCHORD_RADII.pill,
    },
    statusText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xs,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.success,
    },
    emptyCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.sm,
      alignItems: 'flex-start' as const,
    },
    emptyTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    emptySubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 19,
      color: colors.textSecondary,
    },
    emptyActionButton: {
      height: 38,
      paddingHorizontal: AGROCHORD_SPACING.md,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.primary,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 6,
    },
    emptyActionText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
  };
}

export function HoldingsPreviewSection({
  holdings,
}: HoldingsPreviewSectionProps) {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const holdingStyles = useThemedStyles(createHoldingsStyles);
  const iconColor = isDark ? colors.accent : colors.brandForest;

  return (
    <View style={holdingStyles.section}>
      <View style={holdingStyles.headerRow}>
        <View style={holdingStyles.titleRow}>
          <Briefcase color={iconColor} size={18} strokeWidth={2.2} />
          <Text style={holdingStyles.sectionTitle}>Your Holdings</Text>
        </View>

        <Pressable
          onPress={() => router.navigate('/portfolio')}
          style={holdingStyles.viewPortfolioButton}
        >
          <Text style={holdingStyles.viewPortfolioText}>View Portfolio</Text>
          <ArrowRight color={colors.success} size={14} strokeWidth={2.4} />
        </Pressable>
      </View>

      {holdings.length === 0 ? (
        <View style={holdingStyles.emptyCard}>
          <Text style={holdingStyles.emptyTitle}>
            Start growing your farm portfolio
          </Text>
          <Text style={holdingStyles.emptySubtitle}>
            You do not own any farm assets yet. Pick livestock, crops, or land
            to start earning returns.
          </Text>
          <Pressable
            onPress={() => router.navigate('/markets')}
            style={holdingStyles.emptyActionButton}
          >
            <Text style={holdingStyles.emptyActionText}>Explore Markets</Text>
            <ArrowRight
              color={colors.textOnPrimary}
              size={14}
              strokeWidth={2.4}
            />
          </Pressable>
        </View>
      ) : (
        holdings.map((holding) => (
          <Pressable
            key={holding.id}
            onPress={() =>
              router.push({
                pathname: '/holding/[id]',
                params: { id: holding.id },
              })
            }
            style={holdingStyles.holdingCard}
          >
            <Image
              source={ASSET_IMAGES[holding.imageKey]}
              style={holdingStyles.thumbnail}
              contentFit="cover"
            />

            <View style={holdingStyles.detailsColumn}>
              <View style={holdingStyles.titleStatusRow}>
                <Text style={holdingStyles.holdingTitle}>{holding.title}</Text>
                <View style={holdingStyles.statusPill}>
                  <TrendingUp color={colors.success} size={13} strokeWidth={2.4} />
                  <Text style={holdingStyles.statusText}>{holding.statusLabel}</Text>
                </View>
              </View>
              <View style={holdingStyles.metaRow}>
                {holding.changePercent !== 0 ? (
                  <>
                    <Text
                      style={
                        holding.changePercent > 0
                          ? holdingStyles.changeText
                          : holdingStyles.changeTextNegative
                      }
                    >
                      {holding.changePercent > 0
                        ? `▲ +${holding.changePercent.toFixed(1)}%`
                        : `▼ ${holding.changePercent.toFixed(1)}%`}
                    </Text>
                    <Text style={holdingStyles.maturityText}>
                      • {holding.estimatedMaturityLabel}
                    </Text>
                  </>
                ) : (
                  <Text style={holdingStyles.maturityText}>
                    {holding.estimatedMaturityLabel}
                  </Text>
                )}
              </View>
            </View>
          </Pressable>
        ))
      )}
    </View>
  );
}

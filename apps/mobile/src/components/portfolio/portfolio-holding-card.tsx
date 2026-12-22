import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { formatNaira, type PortfolioHolding } from '@agrochord/types';
import { Image } from 'expo-image';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Sprout,
} from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { ASSET_IMAGES } from '@/constants/asset-images';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

interface PortfolioHoldingCardProps {
  holding: PortfolioHolding;
  onPress: () => void;
}

function createHoldingCardStyles(colors: AgrochordThemeColors) {
  return {
    card: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.xl,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.sm + 2,
      boxShadow: '0 2px 10px rgba(16, 61, 43, 0.05)',
    },
    topRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm + 2,
    },
    thumbnail: {
      width: 58,
      height: 58,
      borderRadius: AGROCHORD_RADII.md,
      backgroundColor: colors.surfaceSecondary,
    },
    middleColumn: {
      flex: 1,
      justifyContent: 'center' as const,
      gap: 2,
    },
    title: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    subtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xs + 2,
      color: colors.textSecondary,
    },
    rightColumn: {
      alignItems: 'flex-end' as const,
      justifyContent: 'center' as const,
      gap: 2,
    },
    currentValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.lg,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    returnPercentRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 2,
    },
    returnPercentText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xs + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.success,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    returnPercentNegativeText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xs + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.error,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    progressBlock: {
      gap: 6,
    },
    footerRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    maturityLabel: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xs + 1,
      color: colors.textSecondary,
    },
    statusBadge: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 4,
      backgroundColor: colors.successSoft,
      paddingHorizontal: AGROCHORD_SPACING.xs + 4,
      paddingVertical: 4,
      borderRadius: AGROCHORD_RADII.pill,
    },
    statusBadgeWarn: {
      backgroundColor: colors.warningSoft,
    },
    statusBadgeLoss: {
      backgroundColor: colors.errorSoft,
    },
    statusLabel: {
      fontSize: 11,
      lineHeight: 14,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.success,
    },
    statusLabelWarn: {
      color: colors.warning,
    },
    statusLabelLoss: {
      color: colors.error,
    },
  };
}

export function PortfolioHoldingCard({
  holding,
  onPress,
}: PortfolioHoldingCardProps) {
  const { colors } = useAppTheme();
  const cardStyles = useThemedStyles(createHoldingCardStyles);
  const isReady = holding.status === 'Ready';
  const isWarnStatus =
    holding.status === 'Minor Delay' || holding.status === 'Processing';
  const isLossStatus = holding.status === 'Loss Event';
  const progressWidth = Math.max(
    8,
    Math.min(100, Math.round(holding.maturityProgress * 100)),
  );
  const progressColor = isLossStatus
    ? colors.error
    : isWarnStatus
      ? colors.warning
      : colors.success;

  return (
    <Pressable onPress={onPress} style={cardStyles.card}>
      <View style={cardStyles.topRow}>
        <Image
          source={ASSET_IMAGES[holding.imageKey]}
          style={cardStyles.thumbnail}
          contentFit="cover"
        />

        <View style={cardStyles.middleColumn}>
          <Text numberOfLines={1} style={cardStyles.title}>
            {holding.title}
          </Text>
          <Text numberOfLines={1} style={cardStyles.subtitle}>
            {holding.subtitle}
          </Text>
        </View>

        <View style={cardStyles.rightColumn}>
          <Text selectable numberOfLines={1} style={cardStyles.currentValue}>
            {formatNaira(holding.currentValueKobo).replace('.00', '')}
          </Text>
          {!isLossStatus && holding.changePercent !== 0 ? (
            <View style={cardStyles.returnPercentRow}>
              {holding.changePercent > 0 ? (
                <ArrowUp color={colors.success} size={12} strokeWidth={2.6} />
              ) : (
                <ArrowDown color={colors.error} size={12} strokeWidth={2.6} />
              )}
              <Text
                style={
                  holding.changePercent > 0
                    ? cardStyles.returnPercentText
                    : cardStyles.returnPercentNegativeText
                }
              >
                {holding.changePercent > 0 ? '+' : ''}
                {holding.changePercent.toFixed(1)}%
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      <View style={cardStyles.progressBlock}>
        <Svg
          width="100%"
          height={5}
          viewBox="0 0 100 5"
          preserveAspectRatio="none"
        >
          <Rect
            x={0}
            y={0}
            width={100}
            height={5}
            rx={2.5}
            fill={colors.surfaceSecondary}
          />
          <Rect
            x={0}
            y={0}
            width={progressWidth}
            height={5}
            rx={2.5}
            fill={progressColor}
          />
        </Svg>

        <View style={cardStyles.footerRow}>
          <Text numberOfLines={1} style={cardStyles.maturityLabel}>
            {holding.maturityLabel}
          </Text>

          <View
            style={[
              cardStyles.statusBadge,
              isWarnStatus ? cardStyles.statusBadgeWarn : null,
              isLossStatus ? cardStyles.statusBadgeLoss : null,
            ]}
          >
            {isReady ? (
              <CheckCircle2
                color={colors.success}
                size={12}
                strokeWidth={2.4}
              />
            ) : isWarnStatus ? (
              <Clock color={colors.warning} size={12} strokeWidth={2.4} />
            ) : isLossStatus ? (
              <ShieldAlert color={colors.error} size={12} strokeWidth={2.4} />
            ) : (
              <Sprout color={colors.success} size={12} strokeWidth={2.4} />
            )}
            <Text
              style={[
                cardStyles.statusLabel,
                isWarnStatus ? cardStyles.statusLabelWarn : null,
                isLossStatus ? cardStyles.statusLabelLoss : null,
              ]}
            >
              {holding.status}
            </Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

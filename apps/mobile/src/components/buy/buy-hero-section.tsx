import {
  AGROCHORD_PALETTE,
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import type {
  BuyMetricIconKey,
  BuyMetricItem,
  MarketAssetImageKey,
} from '@agrochord/types';
import { Image } from 'expo-image';
import {
  Calendar,
  Layers,
  MapPin,
  ShieldCheck,
  Sprout,
  TrendingUp,
} from 'lucide-react-native';
import { Fragment } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { ASSET_IMAGES } from '@/constants/asset-images';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

interface BuyHeroSectionProps {
  imageKey: MarketAssetImageKey;
  badgeLabel: string;
  heroTitle: string;
  heroSubtitle: string;
  metrics: readonly BuyMetricItem[];
}

function createBuyHeroStyles(colors: AgrochordThemeColors) {
  return {
    wrapper: {
      gap: AGROCHORD_SPACING.md,
    },
    heroFrame: {
      position: 'relative' as const,
      width: '100%' as const,
      height: 196,
      overflow: 'hidden' as const,
      backgroundColor: colors.surfaceSecondary,
    },
    heroImage: {
      width: '100%' as const,
      height: '100%' as const,
    },
    gradientOverlay: {
      position: 'absolute' as const,
      left: 0,
      right: 0,
      bottom: 0,
      height: 118,
    },
    badgePill: {
      position: 'absolute' as const,
      top: AGROCHORD_SPACING.sm + 2,
      left: AGROCHORD_SPACING.md,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 5,
      backgroundColor: colors.surface,
      paddingHorizontal: AGROCHORD_SPACING.sm + 2,
      paddingVertical: 5,
      borderRadius: AGROCHORD_RADII.pill,
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.16)',
    },
    badgeText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 15,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    overlayTextWrap: {
      position: 'absolute' as const,
      left: AGROCHORD_SPACING.md,
      right: AGROCHORD_SPACING.md,
      bottom: AGROCHORD_SPACING.sm + 4,
      gap: 2,
    },
    heroTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xl + 2,
      lineHeight: 26,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: AGROCHORD_PALETTE.white,
      letterSpacing: -0.3,
    },
    heroSubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 17,
      color: AGROCHORD_PALETTE.sageBackground,
    },
    metricsOuter: {
      paddingHorizontal: AGROCHORD_SPACING.md,
    },
    metricsStrip: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      backgroundColor: colors.surfaceSecondary,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      paddingVertical: AGROCHORD_SPACING.sm + 2,
      paddingHorizontal: AGROCHORD_SPACING.xs,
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
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 19,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      textAlign: 'center' as const,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    metricLabel: {
      fontSize: 11,
      lineHeight: 14,
      color: colors.textSecondary,
      textAlign: 'center' as const,
    },
  };
}

function renderMetricIcon(iconKey: BuyMetricIconKey, color: string) {
  switch (iconKey) {
    case 'price':
      return <Sprout color={color} size={17} />;
    case 'growth':
      return <TrendingUp color={color} size={17} />;
    case 'maturity':
      return <Calendar color={color} size={17} />;
    case 'area':
      return <MapPin color={color} size={17} />;
    case 'capacity':
      return <Layers color={color} size={17} />;
  }
}

export function BuyHeroSection({
  imageKey,
  badgeLabel,
  heroTitle,
  heroSubtitle,
  metrics,
}: BuyHeroSectionProps) {
  const { colors, isDark } = useAppTheme();
  const heroStyles = useThemedStyles(createBuyHeroStyles);
  const growthColor = colors.success;
  const standardIconColor = isDark ? colors.accent : colors.brandForest;

  return (
    <View style={heroStyles.wrapper}>
      <View style={heroStyles.heroFrame}>
        <Image
          source={ASSET_IMAGES[imageKey]}
          style={heroStyles.heroImage}
          contentFit="cover"
        />

        <View style={heroStyles.gradientOverlay} pointerEvents="none">
          <Svg width="100%" height="100%" preserveAspectRatio="none">
            <Defs>
              <LinearGradient
                id="buyHeroScrim"
                x1="0%"
                y1="0%"
                x2="0%"
                y2="100%"
              >
                <Stop
                  offset="0%"
                  stopColor={AGROCHORD_PALETTE.deepGreen}
                  stopOpacity={0}
                />
                <Stop
                  offset="100%"
                  stopColor={AGROCHORD_PALETTE.deepGreen}
                  stopOpacity={0.86}
                />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#buyHeroScrim)" />
          </Svg>
        </View>

        <View style={heroStyles.badgePill}>
          <ShieldCheck color={colors.success} size={14} />
          <Text style={heroStyles.badgeText}>{badgeLabel}</Text>
        </View>

        <View style={heroStyles.overlayTextWrap}>
          <Text style={heroStyles.heroTitle}>{heroTitle}</Text>
          <Text style={heroStyles.heroSubtitle} numberOfLines={1}>
            {heroSubtitle}
          </Text>
        </View>
      </View>

      <View style={heroStyles.metricsOuter}>
        <View style={heroStyles.metricsStrip}>
          {metrics.map((metric, metricIndex) => {
            const iconColor =
              metric.iconKey === 'growth' ? growthColor : standardIconColor;

            return (
              <Fragment key={metric.id}>
                {metricIndex > 0 ? (
                  <View style={heroStyles.metricDivider} />
                ) : null}
                <View style={heroStyles.metricCell}>
                  {renderMetricIcon(metric.iconKey, iconColor)}
                  <Text style={heroStyles.metricValue}>{metric.value}</Text>
                  <Text style={heroStyles.metricLabel}>{metric.label}</Text>
                </View>
              </Fragment>
            );
          })}
        </View>
      </View>
    </View>
  );
}

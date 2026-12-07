import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import type { CommunityLinkedAsset } from '@agrochord/types';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { TrendingDown, TrendingUp } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { resolveCommunityImage } from '@/data/community-seed';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

interface LinkedAssetCardProps {
  asset: CommunityLinkedAsset;
}

function createLinkedAssetStyles(
  colors: AgrochordThemeColors,
  mode: ResolvedTheme,
) {
  const isDark = mode === 'dark';

  return {
    container: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      backgroundColor: isDark ? colors.surfaceSecondary : colors.surfaceElevated,
      borderRadius: AGROCHORD_RADII.md,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: isDark ? colors.border : '#D2E1C6',
      paddingHorizontal: AGROCHORD_SPACING.xs + 2,
      paddingVertical: AGROCHORD_SPACING.xs,
      gap: AGROCHORD_SPACING.sm,
    },
    leftGroup: {
      flex: 1,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs + 2,
    },
    thumbnail: {
      width: 36,
      height: 36,
      borderRadius: AGROCHORD_RADII.sm,
    },
    name: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    changeGroup: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 4,
    },
    changeText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 19,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    positiveText: {
      color: colors.success,
    },
    negativeText: {
      color: colors.error,
    },
  };
}

export function LinkedAssetCard({ asset }: LinkedAssetCardProps) {
  const router = useRouter();
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createLinkedAssetStyles);

  const isPositive = asset.changePercent >= 0;
  const formattedChange = `${isPositive ? '+' : ''}${asset.changePercent.toFixed(1)}%`;

  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: '/asset/[id]',
          params: { id: asset.assetId },
        })
      }
      accessibilityRole="button"
      accessibilityLabel={`View ${asset.name} asset`}
      style={({ pressed }) => [
        styles.container,
        pressed ? { opacity: 0.82 } : null,
      ]}
    >
      <View style={styles.leftGroup}>
        <Image
          source={resolveCommunityImage(asset.imageKey)}
          style={styles.thumbnail}
          contentFit="cover"
          cachePolicy="memory-disk"
        />
        <Text numberOfLines={1} style={styles.name}>
          {asset.name}
        </Text>
      </View>

      <View style={styles.changeGroup}>
        <Text
          style={[
            styles.changeText,
            isPositive ? styles.positiveText : styles.negativeText,
          ]}
        >
          {formattedChange}
        </Text>
        {isPositive ? (
          <TrendingUp color={colors.success} size={15} strokeWidth={2.2} />
        ) : (
          <TrendingDown color={colors.error} size={15} strokeWidth={2.2} />
        )}
      </View>
    </Pressable>
  );
}

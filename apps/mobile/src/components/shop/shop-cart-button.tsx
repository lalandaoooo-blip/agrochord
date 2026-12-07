import {
  AGROCHORD_RADII,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { ShoppingCart } from 'lucide-react-native';
import type { RefObject } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import type { ShopViewRef } from '@/hooks/use-fly-to-cart';

interface ShopCartButtonProps {
  itemCount: number;
  onPress: () => void;
  targetRef?: RefObject<ShopViewRef | null>;
  badgeScale?: Animated.Value;
}

function createCartButtonStyles(colors: AgrochordThemeColors) {
  return {
    container: {
      width: 42,
      height: 42,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      position: 'relative' as const,
    },
    badge: {
      position: 'absolute' as const,
      top: 2,
      right: 1,
      minWidth: 18,
      height: 18,
      borderRadius: AGROCHORD_RADII.pill,
      paddingHorizontal: 4,
      backgroundColor: colors.accent,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      borderWidth: 1.5,
      borderColor: colors.background,
    },
    badgeText: {
      fontSize: 10,
      lineHeight: 12,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnAccent,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
  };
}

export function ShopCartButton({
  itemCount,
  onPress,
  targetRef,
  badgeScale,
}: ShopCartButtonProps) {
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createCartButtonStyles);

  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityLabel={`View cart with ${itemCount} items`}
    >
      <View ref={targetRef} collapsable={false} style={styles.container}>
        <Animated.View
          style={[
            styles.container,
            badgeScale ? { transform: [{ scale: badgeScale }] } : null,
          ]}
        >
          <ShoppingCart color={colors.textPrimary} size={23} strokeWidth={2.1} />
          {itemCount > 0 ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {itemCount > 99 ? '99+' : itemCount}
              </Text>
            </View>
          ) : null}
        </Animated.View>
      </View>
    </Pressable>
  );
}

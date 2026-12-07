import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import type { ShopProduct } from '@agrochord/types';
import { Image } from 'expo-image';
import { Minus, Plus, Trash2 } from 'lucide-react-native';
import { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { resolveShopImage } from '@/data/shop-catalog';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { formatShopNaira } from '@/utils/format-shop-price';

interface AnimatedCartItemRowProps {
  product: ShopProduct;
  quantity: number;
  isExiting: boolean;
  exitDelayMs: number;
  controlsDisabled: boolean;
  onDecrease: () => void;
  onIncrease: () => void;
  onDelete: () => void;
  onExitComplete: (productId: string) => void;
}

function createCartRowStyles(colors: AgrochordThemeColors) {
  return {
    cartCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.sm,
      flexDirection: 'row' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    itemImage: {
      width: 82,
      height: 82,
      borderRadius: AGROCHORD_RADII.md,
      backgroundColor: colors.surfaceSecondary,
    },
    itemContent: {
      flex: 1,
      justifyContent: 'space-between' as const,
      gap: 4,
    },
    itemHeaderRow: {
      flexDirection: 'row' as const,
      alignItems: 'flex-start' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    itemTextWrap: {
      flex: 1,
      gap: 1,
    },
    itemName: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 21,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    itemPackLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 16,
      color: colors.textSecondary,
    },
    itemPrice: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
      marginTop: 2,
    },
    controlsRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      marginTop: 4,
    },
    qtyPill: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      height: 32,
      paddingHorizontal: 6,
      gap: AGROCHORD_SPACING.sm,
    },
    qtyButton: {
      width: 24,
      height: 24,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    qtyValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
      minWidth: 16,
      textAlign: 'center' as const,
    },
  };
}

export function AnimatedCartItemRow({
  product,
  quantity,
  isExiting,
  exitDelayMs,
  controlsDisabled,
  onDecrease,
  onIncrease,
  onDelete,
  onExitComplete,
}: AnimatedCartItemRowProps) {
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createCartRowStyles);
  const { width: screenWidth } = useWindowDimensions();

  const translateX = useRef(new Animated.Value(0)).current;
  const rowOpacity = useRef(new Animated.Value(1)).current;
  const rowScale = useRef(new Animated.Value(1)).current;
  const hasStartedExitRef = useRef(false);
  const onExitCompleteRef = useRef(onExitComplete);
  onExitCompleteRef.current = onExitComplete;

  useEffect(() => {
    if (!isExiting || hasStartedExitRef.current) {
      return;
    }
    hasStartedExitRef.current = true;

    Animated.sequence([
      Animated.delay(exitDelayMs),
      Animated.parallel([
        Animated.timing(translateX, {
          toValue: screenWidth + 48,
          duration: 320,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(rowOpacity, {
          toValue: 0,
          duration: 280,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(rowScale, {
          toValue: 0.92,
          duration: 320,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    ]).start(({ finished }) => {
      if (finished) {
        onExitCompleteRef.current(product.id);
      }
    });
  }, [
    exitDelayMs,
    isExiting,
    product.id,
    rowOpacity,
    rowScale,
    screenWidth,
    translateX,
  ]);

  const actionsDisabled = controlsDisabled || isExiting;

  return (
    <Animated.View
      style={[
        styles.cartCard,
        {
          opacity: rowOpacity,
          transform: [{ translateX }, { scale: rowScale }],
        },
      ]}
    >
      <Image
        source={resolveShopImage(product.imageKey)}
        style={styles.itemImage}
        contentFit="cover"
      />

      <View style={styles.itemContent}>
        <View style={styles.itemHeaderRow}>
          <View style={styles.itemTextWrap}>
            <Text style={styles.itemName} numberOfLines={1}>
              {product.name}
            </Text>
            <Text style={styles.itemPackLabel}>{product.packLabel}</Text>
          </View>
        </View>

        <Text style={styles.itemPrice}>
          {formatShopNaira(product.priceKobo)}
        </Text>

        <View style={styles.controlsRow}>
          <View style={styles.qtyPill}>
            <Pressable
              disabled={actionsDisabled}
              onPress={onDecrease}
              style={styles.qtyButton}
              hitSlop={6}
              accessibilityLabel={`Decrease ${product.name} quantity`}
            >
              <Minus color={colors.textPrimary} size={14} strokeWidth={2.2} />
            </Pressable>
            <Text style={styles.qtyValue}>{quantity}</Text>
            <Pressable
              disabled={actionsDisabled}
              onPress={onIncrease}
              style={styles.qtyButton}
              hitSlop={6}
              accessibilityLabel={`Increase ${product.name} quantity`}
            >
              <Plus color={colors.textPrimary} size={14} strokeWidth={2.2} />
            </Pressable>
          </View>

          <Pressable
            disabled={actionsDisabled}
            onPress={onDelete}
            hitSlop={8}
            accessibilityLabel={`Remove ${product.name}`}
          >
            <Trash2
              color={colors.textSecondary}
              size={17}
              strokeWidth={2}
            />
          </Pressable>
        </View>
      </View>
    </Animated.View>
  );
}

import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { useRouter } from 'expo-router';
import { ChevronLeft, ShoppingBag, Trash2 } from 'lucide-react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  LayoutAnimation,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AnimatedCartItemRow } from '@/components/shop/animated-cart-item-row';
import { SHOP_DELIVERY_FEES_KOBO } from '@/data/shop-catalog';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { useShopStore } from '@/stores/use-shop-store';
import { formatShopNaira } from '@/utils/format-shop-price';

function createCartStyles(colors: AgrochordThemeColors) {
  return {
    screenContainer: {
      flex: 1,
      backgroundColor: colors.background,
    },
    topSafeArea: {
      backgroundColor: colors.background,
    },
    headerBar: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingVertical: AGROCHORD_SPACING.xs + 2,
    },
    iconButton: {
      width: 38,
      height: 38,
      borderRadius: 19,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    headerTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg + 2,
      lineHeight: 26,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    scrollContent: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xs,
      paddingBottom: AGROCHORD_SPACING.lg,
      gap: AGROCHORD_SPACING.sm,
      flexGrow: 1,
    },
    emptyContainer: {
      flex: 1,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      paddingHorizontal: AGROCHORD_SPACING.xl,
      gap: AGROCHORD_SPACING.sm,
    },
    emptyIconWrap: {
      width: 72,
      height: 72,
      borderRadius: 36,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    emptyTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg,
      lineHeight: 24,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    emptySubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 20,
      color: colors.textSecondary,
      textAlign: 'center' as const,
    },
    browseButton: {
      marginTop: AGROCHORD_SPACING.xs,
      height: 46,
      paddingHorizontal: AGROCHORD_SPACING.xl,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    browseButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
    footerSafeArea: {
      backgroundColor: colors.background,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.sm,
      paddingBottom: AGROCHORD_SPACING.md,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      gap: AGROCHORD_SPACING.sm + 2,
    },
    summaryList: {
      gap: AGROCHORD_SPACING.xs + 2,
    },
    summaryRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
    },
    summaryLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 22,
      color: colors.textSecondary,
    },
    summaryValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
      marginVertical: 2,
    },
    totalLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xl,
      lineHeight: 28,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    totalValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xl,
      lineHeight: 28,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    checkoutButton: {
      height: 52,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    checkoutButtonDisabled: {
      backgroundColor: colors.surfaceSecondary,
    },
    checkoutButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
    checkoutButtonTextDisabled: {
      color: colors.textMuted,
    },
  };
}

export default function ShopCartScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createCartStyles);

  const products = useShopStore((state) => state.products);
  const cartItems = useShopStore((state) => state.cartItems);
  const updateCartQuantity = useShopStore((state) => state.updateCartQuantity);
  const removeFromCart = useShopStore((state) => state.removeFromCart);
  const clearCart = useShopStore((state) => state.clearCart);

  const [exitingDelays, setExitingDelays] = useState<Record<string, number>>(
    {},
  );
  const [isClearingAll, setIsClearingAll] = useState(false);
  const pendingClearIdsRef = useRef<Set<string>>(new Set());
  const emptyFadeOpacity = useRef(new Animated.Value(0)).current;

  const detailedItems = useMemo(() => {
    return cartItems
      .map((cartEntry) => {
        const product = products.find(
          (candidate) => candidate.id === cartEntry.productId,
        );
        if (!product) {
          return null;
        }
        return {
          product,
          quantity: cartEntry.quantity,
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [cartItems, products]);

  useEffect(() => {
    if (detailedItems.length === 0) {
      emptyFadeOpacity.setValue(0);
      Animated.timing(emptyFadeOpacity, {
        toValue: 1,
        duration: 240,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }).start();
    }
  }, [detailedItems.length, emptyFadeOpacity]);

  const subtotalKobo = useMemo(
    () =>
      detailedItems.reduce(
        (runningSum, entry) =>
          runningSum + entry.product.priceKobo * entry.quantity,
        0,
      ),
    [detailedItems],
  );

  const standardDeliveryFeeKobo =
    detailedItems.length > 0 ? SHOP_DELIVERY_FEES_KOBO.standard : 0;
  const totalKobo = subtotalKobo + standardDeliveryFeeKobo;

  const triggerSingleExit = useCallback(
    (productId: string) => {
      if (isClearingAll) {
        return;
      }
      setExitingDelays((previousDelays) => {
        if (previousDelays[productId] !== undefined) {
          return previousDelays;
        }
        return {
          ...previousDelays,
          [productId]: 0,
        };
      });
    },
    [isClearingAll],
  );

  const handleClearAllAnimated = useCallback(() => {
    if (isClearingAll || detailedItems.length === 0) {
      return;
    }

    const nextPendingIds = new Set<string>();
    const staggeredDelays: Record<string, number> = {};

    detailedItems.forEach((entry, itemIndex) => {
      nextPendingIds.add(entry.product.id);
      staggeredDelays[entry.product.id] = itemIndex * 110;
    });

    pendingClearIdsRef.current = nextPendingIds;
    setIsClearingAll(true);
    setExitingDelays((previousDelays) => ({
      ...previousDelays,
      ...staggeredDelays,
    }));
  }, [detailedItems, isClearingAll]);

  const handleRowExitComplete = useCallback(
    (productId: string) => {
      if (pendingClearIdsRef.current.has(productId)) {
        pendingClearIdsRef.current.delete(productId);
        if (pendingClearIdsRef.current.size === 0) {
          clearCart();
          setIsClearingAll(false);
          setExitingDelays({});
        }
        return;
      }

      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      removeFromCart(productId);
      setExitingDelays((previousDelays) => {
        const nextDelays = { ...previousDelays };
        delete nextDelays[productId];
        return nextDelays;
      });
    },
    [clearCart, removeFromCart],
  );

  const headerDeleteDisabled = detailedItems.length === 0 || isClearingAll;

  return (
    <View style={styles.screenContainer}>
      <SafeAreaView edges={['top']} style={styles.topSafeArea}>
        <View style={styles.headerBar}>
          <Pressable
            onPress={() => router.back()}
            style={styles.iconButton}
            hitSlop={8}
            accessibilityLabel="Back"
          >
            <ChevronLeft
              color={colors.textPrimary}
              size={22}
              strokeWidth={2.2}
            />
          </Pressable>

          <Text style={styles.headerTitle}>My Cart</Text>

          <Pressable
            disabled={headerDeleteDisabled}
            onPress={handleClearAllAnimated}
            style={styles.iconButton}
            hitSlop={8}
            accessibilityLabel="Clear cart"
          >
            <Trash2
              color={
                !headerDeleteDisabled ? colors.textPrimary : colors.textMuted
              }
              size={20}
              strokeWidth={2}
            />
          </Pressable>
        </View>
      </SafeAreaView>

      {detailedItems.length === 0 ? (
        <Animated.View
          style={[styles.emptyContainer, { opacity: emptyFadeOpacity }]}
        >
          <View style={styles.emptyIconWrap}>
            <ShoppingBag color={colors.success} size={32} strokeWidth={2} />
          </View>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptySubtitle}>
            Add fresh eggs, grains, meat, or farm oils from the Agrochord Shop.
          </Text>
          <Pressable
            onPress={() => router.replace({ pathname: '/shop' })}
            style={styles.browseButton}
          >
            <Text style={styles.browseButtonText}>Browse Shop</Text>
          </Pressable>
        </Animated.View>
      ) : (
        <>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {detailedItems.map(({ product, quantity }) => {
              const exitDelayMs = exitingDelays[product.id];
              const isExiting = exitDelayMs !== undefined;

              return (
                <AnimatedCartItemRow
                  key={product.id}
                  product={product}
                  quantity={quantity}
                  isExiting={isExiting}
                  exitDelayMs={exitDelayMs ?? 0}
                  controlsDisabled={isClearingAll}
                  onDecrease={() => {
                    if (quantity <= 1) {
                      triggerSingleExit(product.id);
                      return;
                    }
                    updateCartQuantity(product.id, quantity - 1);
                  }}
                  onIncrease={() => updateCartQuantity(product.id, quantity + 1)}
                  onDelete={() => triggerSingleExit(product.id)}
                  onExitComplete={handleRowExitComplete}
                />
              );
            })}
          </ScrollView>

          <SafeAreaView edges={['bottom']} style={styles.footerSafeArea}>
            <View style={styles.summaryList}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Subtotal</Text>
                <Text style={styles.summaryValue}>
                  {formatShopNaira(subtotalKobo)}
                </Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Delivery Fee</Text>
                <Text style={styles.summaryValue}>
                  {formatShopNaira(standardDeliveryFeeKobo)}
                </Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.summaryRow}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalValue}>
                  {formatShopNaira(totalKobo)}
                </Text>
              </View>
            </View>

            <Pressable
              disabled={isClearingAll}
              onPress={() => router.push({ pathname: '/shop/checkout' })}
              style={[
                styles.checkoutButton,
                isClearingAll ? styles.checkoutButtonDisabled : null,
              ]}
            >
              <Text
                style={[
                  styles.checkoutButtonText,
                  isClearingAll ? styles.checkoutButtonTextDisabled : null,
                ]}
              >
                Continue to checkout
              </Text>
            </Pressable>
          </SafeAreaView>
        </>
      )}
    </View>
  );
}

import {
  AGROCHORD_PALETTE,
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import type { ShopOrder } from '@agrochord/types';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';
import {
  DEFAULT_FALLBACK_PRODUCT,
  resolveShopImage,
} from '@/data/shop-catalog';
import { useThemedStyles } from '@/hooks/use-app-theme';
import { useShopStore } from '@/stores/use-shop-store';
import { formatShopNaira } from '@/utils/format-shop-price';

const AnimatedSvgPath = Animated.createAnimatedComponent(Path);
const CHECKMARK_PATH_LENGTH = 64;

const FALLBACK_PRIMARY_ITEM = {
  productId: DEFAULT_FALLBACK_PRODUCT.id,
  name: DEFAULT_FALLBACK_PRODUCT.name,
  packLabel: DEFAULT_FALLBACK_PRODUCT.packLabel,
  quantity: 1,
  unitPriceKobo: DEFAULT_FALLBACK_PRODUCT.priceKobo,
  imageKey: DEFAULT_FALLBACK_PRODUCT.imageKey,
};

const FALLBACK_SHOP_ORDER: ShopOrder = {
  id: 'ag-2041',
  referenceCode: 'AG-2041',
  items: [FALLBACK_PRIMARY_ITEM],
  subtotalKobo: 450_000,
  deliveryFeeKobo: 100_000,
  totalKobo: 550_000,
  deliveryOption: 'standard',
  paymentMethod: 'wallet',
  paymentMethodLabel: 'Agrochord Wallet',
  transactionDateLabel: 'Apr 15, 2025 · 9:41 AM',
  arrivalBannerLabel: 'Arriving Tomorrow',
  deliveryAddress: {
    street: '12 Farm Road, Enugu',
    region: 'Enugu State, Nigeria',
  },
  seller: DEFAULT_FALLBACK_PRODUCT.seller,
  stages: [
    {
      key: 'placed',
      title: 'Order Placed',
      subtitle: 'Apr 15, 2025 · 9:41 AM',
      state: 'completed',
    },
    {
      key: 'packed',
      title: 'Packed at the Farm',
      subtitle: 'Quality inspected and sealed',
      state: 'completed',
    },
    {
      key: 'transit',
      title: 'On the Way',
      subtitle: 'In transit',
      state: 'current',
    },
    {
      key: 'delivered',
      title: 'Delivered',
      subtitle: 'Expected tomorrow',
      state: 'upcoming',
    },
  ],
};

function createOrderSuccessStyles(colors: AgrochordThemeColors) {
  return {
    screenContainer: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollContent: {
      flexGrow: 1,
      justifyContent: 'space-between' as const,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xl,
      paddingBottom: AGROCHORD_SPACING.lg,
      gap: AGROCHORD_SPACING.lg,
    },
    heroSection: {
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.md,
    },
    emblemContainer: {
      width: 152,
      height: 152,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      position: 'relative' as const,
    },
    confettiLayer: {
      position: 'absolute' as const,
      top: 0,
      left: 0,
    },
    pulseRing: {
      position: 'absolute' as const,
      width: 96,
      height: 96,
      borderRadius: 48,
      backgroundColor: colors.successSoft,
      borderWidth: 2,
      borderColor: colors.success,
    },
    badgeCircle: {
      width: 82,
      height: 82,
      borderRadius: 41,
      backgroundColor: colors.success,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      boxShadow: '0 8px 20px rgba(39, 128, 82, 0.28)',
    },
    headingGroup: {
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
      paddingHorizontal: AGROCHORD_SPACING.sm,
    },
    headline: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xxl,
      lineHeight: 34,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      textAlign: 'center' as const,
    },
    subtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 22,
      color: colors.textSecondary,
      textAlign: 'center' as const,
    },
    summaryCard: {
      width: '100%' as const,
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.xl,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.md,
    },
    itemPreviewRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    itemThumb: {
      width: 64,
      height: 54,
      borderRadius: AGROCHORD_RADII.md,
      backgroundColor: colors.surfaceSecondary,
    },
    itemPreviewText: {
      flex: 1,
      gap: 2,
    },
    itemTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    itemQuantityMeta: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 17,
      color: colors.textSecondary,
    },
    extraItemsText: {
      fontSize: 11,
      lineHeight: 15,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.success,
    },
    itemLineTotal: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
    },
    metaList: {
      gap: AGROCHORD_SPACING.sm,
    },
    metaRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    metaLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 19,
      color: colors.textSecondary,
    },
    metaValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
      textAlign: 'right' as const,
    },
    totalPaidValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xl,
      lineHeight: 26,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    actionsGroup: {
      gap: AGROCHORD_SPACING.sm,
      paddingTop: AGROCHORD_SPACING.xs,
    },
    primaryButton: {
      height: 52,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    primaryButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
    secondaryButton: {
      height: 50,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.surface,
      borderWidth: 1.5,
      borderColor: colors.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    secondaryButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.primary,
    },
  };
}

export default function ShopOrderSuccessScreen() {
  const router = useRouter();
  const styles = useThemedStyles(createOrderSuccessStyles);

  const orders = useShopStore((state) => state.orders);
  const latestOrderId = useShopStore((state) => state.latestOrderId);

  const displayOrder = useMemo(() => {
    if (latestOrderId) {
      const matched = orders.find((entry) => entry.id === latestOrderId);
      if (matched) {
        return matched;
      }
    }
    return orders[0] ?? FALLBACK_SHOP_ORDER;
  }, [latestOrderId, orders]);

  const primaryItem = displayOrder.items[0] ?? FALLBACK_PRIMARY_ITEM;
  const extraItemCount = Math.max(0, displayOrder.items.length - 1);

  const badgeScale = useRef(new Animated.Value(0.35)).current;
  const badgeOpacity = useRef(new Animated.Value(0)).current;
  const pulseScale = useRef(new Animated.Value(0.75)).current;
  const pulseOpacity = useRef(new Animated.Value(0.65)).current;
  const confettiScale = useRef(new Animated.Value(0.3)).current;
  const confettiOpacity = useRef(new Animated.Value(0)).current;

  const headingOpacity = useRef(new Animated.Value(0)).current;
  const headingTranslateY = useRef(new Animated.Value(16)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const cardTranslateY = useRef(new Animated.Value(20)).current;
  const actionsOpacity = useRef(new Animated.Value(0)).current;
  const actionsTranslateY = useRef(new Animated.Value(18)).current;

  const checkmarkProgress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const nativeSequence = Animated.sequence([
      Animated.parallel([
        Animated.spring(badgeScale, {
          toValue: 1,
          speed: 14,
          bounciness: 11,
          useNativeDriver: true,
        }),
        Animated.timing(badgeOpacity, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.timing(pulseScale, {
          toValue: 1.55,
          duration: 680,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(pulseOpacity, {
          toValue: 0,
          duration: 680,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.spring(confettiScale, {
          toValue: 1,
          speed: 12,
          bounciness: 10,
          useNativeDriver: true,
        }),
        Animated.timing(confettiOpacity, {
          toValue: 0.9,
          duration: 320,
          useNativeDriver: true,
        }),
      ]),
      Animated.stagger(110, [
        Animated.parallel([
          Animated.timing(headingOpacity, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(headingTranslateY, {
            toValue: 0,
            duration: 300,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(cardOpacity, {
            toValue: 1,
            duration: 340,
            useNativeDriver: true,
          }),
          Animated.timing(cardTranslateY, {
            toValue: 0,
            duration: 340,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(actionsOpacity, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(actionsTranslateY, {
            toValue: 0,
            duration: 300,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]),
      ]),
    ]);

    const checkmarkDraw = Animated.sequence([
      Animated.delay(140),
      Animated.timing(checkmarkProgress, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
    ]);

    nativeSequence.start();
    checkmarkDraw.start();
  }, [
    actionsOpacity,
    actionsTranslateY,
    badgeOpacity,
    badgeScale,
    cardOpacity,
    cardTranslateY,
    checkmarkProgress,
    confettiOpacity,
    confettiScale,
    headingOpacity,
    headingTranslateY,
    pulseOpacity,
    pulseScale,
  ]);

  const strokeDashoffset = checkmarkProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [CHECKMARK_PATH_LENGTH, 0],
  });

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.screenContainer}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.heroSection}>
          <View style={styles.emblemContainer}>
            <Animated.View
              style={[
                styles.confettiLayer,
                {
                  opacity: confettiOpacity,
                  transform: [{ scale: confettiScale }],
                },
              ]}
            >
              <Svg width={152} height={152} viewBox="0 0 152 152">
                <Rect
                  x={26}
                  y={18}
                  width={10}
                  height={4}
                  rx={2}
                  transform="rotate(35 26 18)"
                  fill={AGROCHORD_PALETTE.success}
                />
                <Rect
                  x={74}
                  y={8}
                  width={9}
                  height={4}
                  rx={2}
                  transform="rotate(90 74 8)"
                  fill={AGROCHORD_PALETTE.warmGold}
                />
                <Rect
                  x={114}
                  y={20}
                  width={10}
                  height={4}
                  rx={2}
                  transform="rotate(-32 114 20)"
                  fill={AGROCHORD_PALETTE.success}
                />
                <Rect
                  x={12}
                  y={64}
                  width={10}
                  height={4}
                  rx={2}
                  transform="rotate(-14 12 64)"
                  fill={AGROCHORD_PALETTE.warmGold}
                />
                <Rect
                  x={128}
                  y={62}
                  width={10}
                  height={4}
                  rx={2}
                  transform="rotate(14 128 62)"
                  fill={AGROCHORD_PALETTE.warmGold}
                />
                <Rect
                  x={20}
                  y={108}
                  width={10}
                  height={4}
                  rx={2}
                  transform="rotate(-38 20 108)"
                  fill={AGROCHORD_PALETTE.success}
                />
                <Rect
                  x={120}
                  y={106}
                  width={10}
                  height={4}
                  rx={2}
                  transform="rotate(38 120 106)"
                  fill={AGROCHORD_PALETTE.success}
                />
              </Svg>
            </Animated.View>

            <Animated.View
              style={[
                styles.pulseRing,
                {
                  opacity: pulseOpacity,
                  transform: [{ scale: pulseScale }],
                },
              ]}
            />

            <Animated.View
              style={[
                styles.badgeCircle,
                {
                  opacity: badgeOpacity,
                  transform: [{ scale: badgeScale }],
                },
              ]}
            >
              <Svg width={44} height={44} viewBox="0 0 82 82">
                <AnimatedSvgPath
                  d="M20 43 L35 58 L62 27"
                  fill="none"
                  stroke={AGROCHORD_PALETTE.white}
                  strokeWidth={8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={CHECKMARK_PATH_LENGTH}
                  strokeDashoffset={strokeDashoffset}
                />
              </Svg>
            </Animated.View>
          </View>

          <Animated.View
            style={[
              styles.headingGroup,
              {
                opacity: headingOpacity,
                transform: [{ translateY: headingTranslateY }],
              },
            ]}
          >
            <Text style={styles.headline}>Order Successful!</Text>
            <Text style={styles.subtitle}>
              Your order has been placed successfully.
            </Text>
          </Animated.View>

          <Animated.View
            style={[
              styles.summaryCard,
              {
                opacity: cardOpacity,
                transform: [{ translateY: cardTranslateY }],
              },
            ]}
          >
            <View style={styles.itemPreviewRow}>
              <Image
                source={resolveShopImage(primaryItem.imageKey)}
                style={styles.itemThumb}
                contentFit="cover"
              />
              <View style={styles.itemPreviewText}>
                <Text style={styles.itemTitle} numberOfLines={1}>
                  {primaryItem.name}
                </Text>
                <Text style={styles.itemQuantityMeta}>
                  {primaryItem.packLabel} × {primaryItem.quantity}
                </Text>
                {extraItemCount > 0 ? (
                  <Text style={styles.extraItemsText}>
                    +{extraItemCount} more{' '}
                    {extraItemCount === 1 ? 'item' : 'items'}
                  </Text>
                ) : null}
              </View>
              <Text style={styles.itemLineTotal}>
                {formatShopNaira(primaryItem.unitPriceKobo * primaryItem.quantity)}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.metaList}>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Order Reference</Text>
                <Text selectable style={styles.metaValue}>
                  {displayOrder.referenceCode}
                </Text>
              </View>

              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Payment Method</Text>
                <Text style={styles.metaValue}>
                  {displayOrder.paymentMethodLabel}
                </Text>
              </View>

              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Transaction Date</Text>
                <Text style={styles.metaValue}>
                  {displayOrder.transactionDateLabel}
                </Text>
              </View>

              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Total Paid</Text>
                <Text selectable style={styles.totalPaidValue}>
                  {formatShopNaira(displayOrder.totalKobo)}
                </Text>
              </View>
            </View>
          </Animated.View>
        </View>

        <Animated.View
          style={[
            styles.actionsGroup,
            {
              opacity: actionsOpacity,
              transform: [{ translateY: actionsTranslateY }],
            },
          ]}
        >
          <Pressable
            onPress={() =>
              router.replace({
                pathname: '/shop/order/[id]',
                params: { id: displayOrder.id },
              })
            }
            style={styles.primaryButton}
          >
            <Text style={styles.primaryButtonText}>View Order</Text>
          </Pressable>

          <Pressable
            onPress={() => router.navigate('/shop')}
            style={styles.secondaryButton}
          >
            <Text style={styles.secondaryButtonText}>Continue Shopping</Text>
          </Pressable>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

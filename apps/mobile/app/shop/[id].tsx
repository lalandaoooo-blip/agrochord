import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Calendar,
  ChevronLeft,
  CircleCheck,
  MapPin,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Tag,
  Truck,
  X,
} from 'lucide-react-native';
import { type ShopProduct } from '@agrochord/types';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlyToCartOverlay } from '@/components/shop/fly-to-cart-overlay';
import { ShopCartButton } from '@/components/shop/shop-cart-button';
import { resolveShopImage } from '@/data/shop-catalog';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { useFlyToCart, type ShopViewRef } from '@/hooks/use-fly-to-cart';
import { agrochordApiClient } from '@/services/api-client';
import { useShopStore } from '@/stores/use-shop-store';
import { mapShopProductToUi } from '@/utils/api-mappers';
import { formatShopNaira } from '@/utils/format-shop-price';

function createProductDetailStyles(
  colors: AgrochordThemeColors,
  mode: ResolvedTheme,
) {
  const isDark = mode === 'dark';

  return {
    screenContainer: {
      flex: 1,
      backgroundColor: colors.background,
    },
    topSafeArea: {
      backgroundColor: colors.background,
    },
    topBar: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingVertical: AGROCHORD_SPACING.xs,
    },
    backButton: {
      width: 38,
      height: 38,
      borderRadius: 19,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    scrollContent: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xs,
      paddingBottom: AGROCHORD_SPACING.xl,
      gap: AGROCHORD_SPACING.md,
    },
    heroImageFrame: {
      width: '100%' as const,
      aspectRatio: 1.48,
      borderRadius: AGROCHORD_RADII.lg + 2,
      borderCurve: 'continuous' as const,
      overflow: 'hidden' as const,
      backgroundColor: colors.surfaceSecondary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    heroImage: {
      width: '100%' as const,
      height: '100%' as const,
    },
    headlineBlock: {
      gap: 4,
    },
    productTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xxl - 2,
      lineHeight: 32,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    packLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 22,
      color: colors.textSecondary,
    },
    sourceRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 6,
      marginTop: 2,
    },
    sourceLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 19,
      color: colors.textPrimary,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
    },
    priceStockRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    priceValue: {
      fontSize: 30,
      lineHeight: 36,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    stockPill: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 6,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.successSoft,
      paddingHorizontal: AGROCHORD_SPACING.sm,
      paddingVertical: 6,
    },
    stockPillOut: {
      backgroundColor: colors.errorSoft,
    },
    stockDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: colors.success,
    },
    stockDotOut: {
      backgroundColor: colors.error,
    },
    stockText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.success,
    },
    stockTextOut: {
      color: colors.error,
    },
    sellerCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.sm + 2,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    sellerAvatar: {
      width: 46,
      height: 46,
      borderRadius: 23,
      backgroundColor: colors.surfaceSecondary,
    },
    sellerInfo: {
      flex: 1,
      gap: 2,
    },
    sellerName: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    sellerLocationRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 4,
    },
    sellerLocationText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 16,
      color: colors.textSecondary,
    },
    viewFarmButton: {
      borderRadius: AGROCHORD_RADII.pill,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
      paddingHorizontal: AGROCHORD_SPACING.sm + 2,
      paddingVertical: 7,
    },
    viewFarmText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    traceabilitySection: {
      gap: AGROCHORD_SPACING.xs + 2,
    },
    sectionHeading: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    traceGrid: {
      flexDirection: 'row' as const,
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.sm + 2,
      gap: AGROCHORD_SPACING.xs,
    },
    traceCell: {
      flex: 1,
      flexDirection: 'row' as const,
      alignItems: 'flex-start' as const,
      gap: 6,
    },
    traceTextWrap: {
      flex: 1,
      gap: 2,
    },
    traceLabel: {
      fontSize: 11,
      lineHeight: 14,
      color: colors.textSecondary,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
    },
    traceValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      color: colors.textPrimary,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
    },
    stepperWrap: {
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
      paddingTop: AGROCHORD_SPACING.xs,
    },
    stepperBar: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      width: 216,
      height: 46,
      borderRadius: AGROCHORD_RADII.md,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: AGROCHORD_SPACING.sm,
    },
    stepperButton: {
      width: 34,
      height: 34,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    stepperQuantity: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg,
      lineHeight: 24,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    deliveryHintRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 6,
    },
    deliveryHintText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 19,
      color: colors.textSecondary,
    },
    footerSafeArea: {
      backgroundColor: colors.background,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xs,
      paddingBottom: AGROCHORD_SPACING.sm,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    addToCartButton: {
      height: 52,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.primary,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    addToCartButtonDisabled: {
      backgroundColor: colors.surfaceSecondary,
    },
    addToCartText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
    addToCartTextDisabled: {
      color: colors.textMuted,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: isDark
        ? 'rgba(0, 0, 0, 0.72)'
        : 'rgba(9, 47, 32, 0.45)',
      justifyContent: 'center' as const,
      paddingHorizontal: AGROCHORD_SPACING.lg,
    },
    modalCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.xl,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.lg,
      gap: AGROCHORD_SPACING.md,
    },
    modalHeader: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
    },
    modalTitleWrap: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    modalTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg,
      lineHeight: 24,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    modalMetaList: {
      gap: AGROCHORD_SPACING.xs + 2,
    },
    modalMetaRow: {
      flexDirection: 'row' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    modalMetaLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      color: colors.textSecondary,
    },
    modalMetaValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
      textAlign: 'right' as const,
      flexShrink: 1,
    },
    modalCloseButton: {
      height: 44,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    modalCloseText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
  };
}

export default function ShopProductDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createProductDetailStyles);

  const products = useShopStore((state) => state.products);
  const cartItems = useShopStore((state) => state.cartItems);
  const addToCart = useShopStore((state) => state.addToCart);
  const [fetchedProduct, setFetchedProduct] = useState<ShopProduct | null>(null);

  useEffect(() => {
    let isMounted = true;
    if (!id || products.some((entry) => entry.id === id)) {
      return undefined;
    }
    void agrochordApiClient
      .getShopProduct(id)
      .then((item) => {
        if (isMounted) {
          setFetchedProduct(mapShopProductToUi(item));
        }
      })
      .catch(() => undefined);

    return () => {
      isMounted = false;
    };
  }, [id, products]);

  const product = useMemo(
    () => products.find((entry) => entry.id === id) ?? fetchedProduct,
    [fetchedProduct, id, products],
  );

  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [farmModalVisible, setFarmModalVisible] = useState(false);

  const heroImageRef = useRef<ShopViewRef | null>(null);
  const {
    overlayRef,
    cartTargetRef,
    badgeScale,
    flyingTokens,
    triggerFlyToCart,
    consumeCompleteCallback,
  } = useFlyToCart();

  const totalCartCount = useMemo(
    () =>
      cartItems.reduce(
        (runningCount, cartItem) => runningCount + cartItem.quantity,
        0,
      ),
    [cartItems],
  );

  if (!product) {
    return (
      <View style={styles.screenContainer}>
        <SafeAreaView edges={['top']} style={styles.topSafeArea}>
          <View style={styles.topBar}>
            <Pressable
              onPress={() => router.back()}
              style={styles.backButton}
              hitSlop={8}
              accessibilityLabel="Back"
            >
              <ChevronLeft
                color={colors.textPrimary}
                size={20}
                strokeWidth={2.2}
              />
            </Pressable>
            <Text style={styles.productTitle}>Produce Detail</Text>
            <View style={{ width: 36 }} />
          </View>
        </SafeAreaView>
      </View>
    );
  }

  const isInStock = product.stockCount > 0;
  const maxSelectable = Math.max(1, product.stockCount);
  const ctaTextColor = isInStock ? colors.textOnPrimary : colors.textMuted;

  const handlePressAddToCart = () => {
    if (!isInStock) {
      return;
    }
    triggerFlyToCart({
      originRef: heroImageRef,
      imageKey: product.imageKey,
      onLand: () => addToCart(product.id, selectedQuantity),
    });
  };

  return (
    <View style={styles.screenContainer}>
      <SafeAreaView edges={['top']} style={styles.topSafeArea}>
        <View style={styles.topBar}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backButton}
            hitSlop={8}
            accessibilityLabel="Back to Shop"
          >
            <ChevronLeft
              color={colors.textPrimary}
              size={20}
              strokeWidth={2.2}
            />
          </Pressable>

          <ShopCartButton
            itemCount={totalCartCount}
            onPress={() => router.push('/shop/cart')}
            targetRef={cartTargetRef}
            badgeScale={badgeScale}
          />
        </View>
      </SafeAreaView>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View
          ref={heroImageRef}
          collapsable={false}
          style={styles.heroImageFrame}
        >
          <Image
            source={resolveShopImage(product.imageKey)}
            style={styles.heroImage}
            contentFit="cover"
          />
        </View>

        <View style={styles.headlineBlock}>
          <Text style={styles.productTitle}>{product.name}</Text>
          <Text style={styles.packLabel}>{product.packLabel}</Text>
          <View style={styles.sourceRow}>
            <CircleCheck color={colors.success} size={16} strokeWidth={2.3} />
            <Text style={styles.sourceLabel}>{product.sourceLabel}</Text>
          </View>
        </View>

        <View style={styles.priceStockRow}>
          <Text style={styles.priceValue}>
            {formatShopNaira(product.priceKobo)}
          </Text>

          <View
            style={[
              styles.stockPill,
              !isInStock ? styles.stockPillOut : null,
            ]}
          >
            <View
              style={[
                styles.stockDot,
                !isInStock ? styles.stockDotOut : null,
              ]}
            />
            <Text
              style={[
                styles.stockText,
                !isInStock ? styles.stockTextOut : null,
              ]}
            >
              {isInStock ? 'In stock' : 'Out of stock'}
            </Text>
          </View>
        </View>

        <View style={styles.sellerCard}>
          <Image
            source={resolveShopImage(product.seller.avatarImageKey)}
            style={styles.sellerAvatar}
            contentFit="cover"
          />
          <View style={styles.sellerInfo}>
            <Text style={styles.sellerName}>{product.seller.name}</Text>
            <View style={styles.sellerLocationRow}>
              <MapPin color={colors.textSecondary} size={13} />
              <Text style={styles.sellerLocationText}>
                {product.seller.location}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={() => setFarmModalVisible(true)}
            style={styles.viewFarmButton}
          >
            <Text style={styles.viewFarmText}>View Farm</Text>
          </Pressable>
        </View>

        <View style={styles.traceabilitySection}>
          <Text style={styles.sectionHeading}>Farm Traceability</Text>

          <View style={styles.traceGrid}>
            <View style={styles.traceCell}>
              <Calendar color={colors.textSecondary} size={15} />
              <View style={styles.traceTextWrap}>
                <Text style={styles.traceLabel}>Harvested</Text>
                <Text style={styles.traceValue}>
                  {product.traceability.harvestedLabel}
                </Text>
              </View>
            </View>

            <View style={styles.traceCell}>
              <Package color={colors.textSecondary} size={15} />
              <View style={styles.traceTextWrap}>
                <Text style={styles.traceLabel}>Packed</Text>
                <Text style={styles.traceValue}>
                  {product.traceability.packedLabel}
                </Text>
              </View>
            </View>

            <View style={styles.traceCell}>
              <Tag color={colors.textSecondary} size={15} />
              <View style={styles.traceTextWrap}>
                <Text style={styles.traceLabel}>Batch ID</Text>
                <Text style={styles.traceValue} numberOfLines={1}>
                  {product.traceability.batchId}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.stepperWrap}>
          <View style={styles.stepperBar}>
            <Pressable
              onPress={() =>
                setSelectedQuantity((currentQuantity) =>
                  Math.max(1, currentQuantity - 1),
                )
              }
              style={styles.stepperButton}
              hitSlop={8}
              accessibilityLabel="Decrease quantity"
            >
              <Minus color={colors.textPrimary} size={18} strokeWidth={2.2} />
            </Pressable>

            <Text style={styles.stepperQuantity}>{selectedQuantity}</Text>

            <Pressable
              onPress={() =>
                setSelectedQuantity((currentQuantity) =>
                  Math.min(maxSelectable, currentQuantity + 1),
                )
              }
              style={styles.stepperButton}
              hitSlop={8}
              accessibilityLabel="Increase quantity"
            >
              <Plus color={colors.textPrimary} size={18} strokeWidth={2.2} />
            </Pressable>
          </View>

          <View style={styles.deliveryHintRow}>
            <Truck color={colors.success} size={16} strokeWidth={2.1} />
            <Text style={styles.deliveryHintText}>
              Delivery calculated at checkout
            </Text>
          </View>
        </View>
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.footerSafeArea}>
        <Pressable
          disabled={!isInStock}
          onPress={handlePressAddToCart}
          style={[
            styles.addToCartButton,
            !isInStock ? styles.addToCartButtonDisabled : null,
          ]}
        >
          <ShoppingCart color={ctaTextColor} size={19} strokeWidth={2.2} />
          <Text
            style={[
              styles.addToCartText,
              !isInStock ? styles.addToCartTextDisabled : null,
            ]}
          >
            {isInStock ? 'Add to cart' : 'Out of stock'}
          </Text>
        </Pressable>
      </SafeAreaView>

      <Modal
        visible={farmModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setFarmModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleWrap}>
                <ShieldCheck color={colors.success} size={20} />
                <Text style={styles.modalTitle}>Farm Verification</Text>
              </View>
              <Pressable
                onPress={() => setFarmModalVisible(false)}
                hitSlop={8}
                accessibilityLabel="Close farm details"
              >
                <X color={colors.textSecondary} size={20} />
              </Pressable>
            </View>

            <View style={styles.modalMetaList}>
              <View style={styles.modalMetaRow}>
                <Text style={styles.modalMetaLabel}>Farm Name</Text>
                <Text style={styles.modalMetaValue}>
                  {product.seller.farmName}
                </Text>
              </View>
              <View style={styles.modalMetaRow}>
                <Text style={styles.modalMetaLabel}>Producer</Text>
                <Text style={styles.modalMetaValue}>{product.seller.name}</Text>
              </View>
              <View style={styles.modalMetaRow}>
                <Text style={styles.modalMetaLabel}>Verification</Text>
                <Text style={styles.modalMetaValue}>
                  {product.seller.verifiedLabel}
                </Text>
              </View>
              <View style={styles.modalMetaRow}>
                <Text style={styles.modalMetaLabel}>Buyer Rating</Text>
                <Text style={styles.modalMetaValue}>
                  {product.seller.rating} / 5.0
                </Text>
              </View>
              <View style={styles.modalMetaRow}>
                <Text style={styles.modalMetaLabel}>Active Produce</Text>
                <Text style={styles.modalMetaValue}>
                  {product.seller.activeProduceCount} listings
                </Text>
              </View>
            </View>

            <Pressable
              onPress={() => setFarmModalVisible(false)}
              style={styles.modalCloseButton}
            >
              <Text style={styles.modalCloseText}>Done</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <FlyToCartOverlay
        overlayRef={overlayRef}
        tokens={flyingTokens}
        onTokenFinish={consumeCompleteCallback}
      />
    </View>
  );
}

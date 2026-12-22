import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import type { ShopCategory, ShopProduct } from '@agrochord/types';
import { FlashList } from '@shopify/flash-list';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  ChevronLeft,
  ChevronRight,
  Search,
  Sprout,
  Store,
  X,
} from 'lucide-react-native';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from 'react';
import {
  Animated,
  Easing,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlyToCartOverlay } from '@/components/shop/fly-to-cart-overlay';
import { ShopCartButton } from '@/components/shop/shop-cart-button';
import {
  createShopProductCardStyles,
  ShopProductCard,
} from '@/components/shop/shop-product-card';
import { SHOP_CATEGORIES } from '@/data/shop-catalog';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { useFlyToCart, type ShopViewRef } from '@/hooks/use-fly-to-cart';
import { useShopStore } from '@/stores/use-shop-store';

function createShopHomeStyles(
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
    headerRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xs,
      paddingBottom: AGROCHORD_SPACING.sm,
    },
    headerLeft: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    backButton: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    headerTitle: {
      flex: 1,
      textAlign: 'center' as const,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg + 1,
      lineHeight: 26,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    controlsBlock: {
      gap: AGROCHORD_SPACING.sm,
      paddingBottom: AGROCHORD_SPACING.sm,
    },
    searchBox: {
      marginHorizontal: AGROCHORD_SPACING.md,
      height: 44,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      paddingHorizontal: AGROCHORD_SPACING.sm + 2,
      gap: AGROCHORD_SPACING.xs,
    },
    searchInput: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      color: colors.textPrimary,
      paddingVertical: 0,
    },
    categoryStrip: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.xs,
    },
    categoryChip: {
      height: 36,
      paddingHorizontal: AGROCHORD_SPACING.md,
      borderRadius: AGROCHORD_RADII.pill,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    categoryChipSelected: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    categoryChipText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    categoryChipTextSelected: {
      color: colors.textOnPrimary,
    },
    sellerBanner: {
      marginHorizontal: AGROCHORD_SPACING.md,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      backgroundColor: isDark ? colors.surfaceSecondary : '#DFEBD5',
      borderWidth: 1,
      borderColor: isDark ? colors.border : '#CEE0C1',
      paddingHorizontal: AGROCHORD_SPACING.sm + 2,
      paddingVertical: AGROCHORD_SPACING.sm + 2,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    sellerBannerIconWrap: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: isDark ? colors.brandForest : '#C9DFBA',
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    sellerBannerTextWrap: {
      flex: 1,
      gap: 2,
    },
    sellerBannerTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    sellerBannerSubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 17,
      color: colors.textSecondary,
    },
    gridContent: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xs,
      paddingBottom: AGROCHORD_SPACING.xxl,
    },
    leftColumnCell: {
      flex: 1,
      paddingRight: 6,
    },
    rightColumnCell: {
      flex: 1,
      paddingLeft: 6,
    },
    emptyStateWrap: {
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      paddingVertical: AGROCHORD_SPACING.xxl,
      paddingHorizontal: AGROCHORD_SPACING.lg,
      gap: AGROCHORD_SPACING.xs,
    },
    emptyStateTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    emptyStateSubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 20,
      color: colors.textSecondary,
      textAlign: 'center' as const,
    },
  };
}

export default function ShopHomeScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createShopHomeStyles);
  const cardStyles = useThemedStyles(createShopProductCardStyles);

  const products = useShopStore((state) => state.products);
  const userListings = useShopStore((state) => state.userListings);
  const cartItems = useShopStore((state) => state.cartItems);
  const addToCart = useShopStore((state) => state.addToCart);
  const refreshProducts = useShopStore((state) => state.refreshProducts);
  const refreshMyListings = useShopStore((state) => state.refreshMyListings);

  useFocusEffect(
    useCallback(() => {
      void Promise.all([refreshProducts(), refreshMyListings()]);
    }, [refreshMyListings, refreshProducts]),
  );

  const [selectedCategory, setSelectedCategory] = useState<ShopCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isGridReady, setIsGridReady] = useState(false);
  const gridOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const frameHandle = requestAnimationFrame(() => {
      setIsGridReady(true);
    });
    return () => {
      cancelAnimationFrame(frameHandle);
    };
  }, []);

  useEffect(() => {
    if (!isGridReady) {
      return;
    }
    Animated.timing(gridOpacity, {
      toValue: 1,
      duration: 150,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [gridOpacity, isGridReady]);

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

  const filteredProducts = useMemo(() => {
    const trimmedQuery = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'All' || product.category === selectedCategory;
      if (!matchesCategory) {
        return false;
      }
      if (!trimmedQuery) {
        return true;
      }
      return (
        product.name.toLowerCase().includes(trimmedQuery) ||
        product.packLabel.toLowerCase().includes(trimmedQuery) ||
        product.category.toLowerCase().includes(trimmedQuery)
      );
    });
  }, [products, searchQuery, selectedCategory]);

  const hasPublishedListings = userListings.length > 0;

  const handlePressSellerBanner = () => {
    if (hasPublishedListings) {
      router.push('/shop/seller');
      return;
    }
    router.push('/shop/seller/new');
  };

  const handleOpenProduct = useCallback(
    (productId: string) => {
      router.push({
        pathname: '/shop/[id]',
        params: { id: productId },
      });
    },
    [router],
  );

  const handleAddProduct = useCallback(
    (product: ShopProduct, originRef: RefObject<ShopViewRef | null>) => {
      triggerFlyToCart({
        originRef,
        imageKey: product.imageKey,
        onLand: () => addToCart(product.id, 1),
      });
    },
    [addToCart, triggerFlyToCart],
  );

  return (
    <View style={styles.screenContainer}>
      <SafeAreaView edges={['top']} style={styles.topSafeArea}>
        <View style={styles.headerRow}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backButton}
            hitSlop={8}
            accessibilityLabel="Go back"
          >
            <ChevronLeft
              color={colors.textPrimary}
              size={20}
              strokeWidth={2.2}
            />
          </Pressable>

          <Text style={styles.headerTitle}>Shop</Text>

          <ShopCartButton
            itemCount={totalCartCount}
            onPress={() => router.push('/shop/cart')}
            targetRef={cartTargetRef}
            badgeScale={badgeScale}
          />
        </View>
      </SafeAreaView>

      <View style={styles.controlsBlock}>
        <View style={styles.searchBox}>
          <Search color={colors.textSecondary} size={18} strokeWidth={2} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search products..."
            placeholderTextColor={colors.textMuted}
            style={styles.searchInput}
            returnKeyType="search"
          />
          {searchQuery.length > 0 ? (
            <Pressable
              onPress={() => setSearchQuery('')}
              hitSlop={8}
              accessibilityLabel="Clear search"
            >
              <X color={colors.textSecondary} size={16} />
            </Pressable>
          ) : null}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryStrip}
        >
          {SHOP_CATEGORIES.map((category) => {
            const isSelected = selectedCategory === category;
            return (
              <Pressable
                key={category}
                onPress={() => setSelectedCategory(category)}
                style={[
                  styles.categoryChip,
                  isSelected ? styles.categoryChipSelected : null,
                ]}
              >
                <Text
                  style={[
                    styles.categoryChipText,
                    isSelected ? styles.categoryChipTextSelected : null,
                  ]}
                >
                  {category}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <Pressable
          onPress={handlePressSellerBanner}
          style={styles.sellerBanner}
          accessibilityRole="button"
          accessibilityLabel={
            hasPublishedListings ? 'View my listings' : 'Sell on Agrochord'
          }
        >
          <View style={styles.sellerBannerIconWrap}>
            {hasPublishedListings ? (
              <Store color={colors.success} size={20} strokeWidth={2.1} />
            ) : (
              <Sprout color={colors.success} size={20} strokeWidth={2.1} />
            )}
          </View>

          <View style={styles.sellerBannerTextWrap}>
            <Text style={styles.sellerBannerTitle}>
              {hasPublishedListings ? 'View my listings' : 'Sell on Agrochord'}
            </Text>
            <Text style={styles.sellerBannerSubtitle} numberOfLines={2}>
              {hasPublishedListings
                ? 'Manage your active listings and buyer orders'
                : 'Turn your harvest into income'}
            </Text>
          </View>

          <ChevronRight
            color={colors.textSecondary}
            size={20}
            strokeWidth={2.1}
          />
        </Pressable>
      </View>

      {isGridReady ? (
        <Animated.View style={{ flex: 1, opacity: gridOpacity }}>
          <FlashList
            data={filteredProducts}
            numColumns={2}
            keyExtractor={(product: ShopProduct) => product.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.gridContent}
            renderItem={({
              item,
              index,
            }: {
              item: ShopProduct;
              index: number;
            }) => (
              <View
                style={
                  index % 2 === 0
                    ? styles.leftColumnCell
                    : styles.rightColumnCell
                }
              >
                <ShopProductCard
                  product={item}
                  styles={cardStyles}
                  successColor={colors.success}
                  textOnPrimaryColor={colors.textOnPrimary}
                  onPressCard={handleOpenProduct}
                  onPressAdd={handleAddProduct}
                />
              </View>
            )}
            ListEmptyComponent={
              <View style={styles.emptyStateWrap}>
                <Text style={styles.emptyStateTitle}>
                  {products.length === 0
                    ? 'Nothing listed in the Shop yet'
                    : 'No produce found'}
                </Text>
                <Text style={styles.emptyStateSubtitle}>
                  {products.length === 0
                    ? 'Produce listed by sellers will appear here. Tap Sell on Agrochord above to post the first item.'
                    : 'Try switching category filters or searching with another term.'}
                </Text>
              </View>
            }
          />
        </Animated.View>
      ) : (
        <View style={{ flex: 1 }} />
      )}

      <FlyToCartOverlay
        overlayRef={overlayRef}
        tokens={flyingTokens}
        onTokenFinish={consumeCompleteCallback}
      />
    </View>
  );
}

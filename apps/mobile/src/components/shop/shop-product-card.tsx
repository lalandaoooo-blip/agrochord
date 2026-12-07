import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import type { ShopProduct } from '@agrochord/types';
import { Image } from 'expo-image';
import { CircleCheck, Plus } from 'lucide-react-native';
import { memo, useRef, type RefObject } from 'react';
import { Pressable, Text, View } from 'react-native';
import { resolveShopImage } from '@/data/shop-catalog';
import type { ShopViewRef } from '@/hooks/use-fly-to-cart';
import { formatShopNaira } from '@/utils/format-shop-price';

export function createShopProductCardStyles(colors: AgrochordThemeColors) {
  return {
    card: {
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.xs + 2,
      marginBottom: AGROCHORD_SPACING.sm,
      gap: AGROCHORD_SPACING.xs,
    },
    imageWrap: {
      width: '100%' as const,
      aspectRatio: 1.32,
      borderRadius: AGROCHORD_RADII.md,
      overflow: 'hidden' as const,
      backgroundColor: colors.surfaceSecondary,
    },
    productImage: {
      width: '100%' as const,
      height: '100%' as const,
    },
    soldOutBadge: {
      position: 'absolute' as const,
      top: 6,
      right: 6,
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.pill,
      paddingHorizontal: 8,
      paddingVertical: 3,
    },
    soldOutText: {
      fontSize: 10,
      lineHeight: 12,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textSecondary,
    },
    detailsBlock: {
      gap: 2,
    },
    title: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 19,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    packLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      color: colors.textSecondary,
    },
    priceText: {
      marginTop: 2,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    sourceRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 4,
      marginTop: 1,
    },
    sourceText: {
      fontSize: 11,
      lineHeight: 15,
      color: colors.textSecondary,
      flexShrink: 1,
    },
    addButton: {
      marginTop: 'auto' as const,
      height: 36,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.primary,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: 4,
    },
    addButtonDisabled: {
      backgroundColor: colors.surfaceSecondary,
    },
    addButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
    addButtonTextDisabled: {
      color: colors.textMuted,
    },
  };
}

export type ShopProductCardStyles = ReturnType<
  typeof createShopProductCardStyles
>;

interface ShopProductCardProps {
  product: ShopProduct;
  styles: Readonly<ShopProductCardStyles>;
  successColor: string;
  textOnPrimaryColor: string;
  onPressCard: (productId: string) => void;
  onPressAdd: (
    product: ShopProduct,
    originRef: RefObject<ShopViewRef | null>,
  ) => void;
}

export const ShopProductCard = memo(function ShopProductCard({
  product,
  styles,
  successColor,
  textOnPrimaryColor,
  onPressCard,
  onPressAdd,
}: ShopProductCardProps) {
  const imageContainerRef = useRef<ShopViewRef | null>(null);
  const isOutOfStock = product.stockCount <= 0;

  return (
    <Pressable onPress={() => onPressCard(product.id)} style={styles.card}>
      <View
        ref={imageContainerRef}
        collapsable={false}
        style={styles.imageWrap}
      >
        <Image
          source={resolveShopImage(product.imageKey)}
          style={styles.productImage}
          contentFit="cover"
          cachePolicy="memory-disk"
          recyclingKey={product.id}
        />
        {isOutOfStock ? (
          <View style={styles.soldOutBadge}>
            <Text style={styles.soldOutText}>Sold out</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.detailsBlock}>
        <Text style={styles.title} numberOfLines={1}>
          {product.name}
        </Text>
        <Text style={styles.packLabel} numberOfLines={1}>
          {product.packLabel}
        </Text>
        <Text style={styles.priceText}>
          {formatShopNaira(product.priceKobo)}
        </Text>
        <View style={styles.sourceRow}>
          <CircleCheck color={successColor} size={13} strokeWidth={2.3} />
          <Text style={styles.sourceText} numberOfLines={1}>
            {product.sourceLabel}
          </Text>
        </View>
      </View>

      <Pressable
        disabled={isOutOfStock}
        onPress={(pressEvent) => {
          pressEvent.stopPropagation();
          onPressAdd(product, imageContainerRef);
        }}
        style={[
          styles.addButton,
          isOutOfStock ? styles.addButtonDisabled : null,
        ]}
        accessibilityLabel={`Add ${product.name} to cart`}
      >
        {!isOutOfStock ? (
          <Plus color={textOnPrimaryColor} size={15} strokeWidth={2.5} />
        ) : null}
        <Text
          style={[
            styles.addButtonText,
            isOutOfStock ? styles.addButtonTextDisabled : null,
          ]}
        >
          {isOutOfStock ? 'Sold out' : 'Add'}
        </Text>
      </Pressable>
    </Pressable>
  );
});

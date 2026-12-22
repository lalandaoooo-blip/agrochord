import {
  AGROCHORD_PALETTE,
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import type {
  SellerDeliveryMode,
  ShopListingOriginTab,
  ShopProductCategory,
} from '@agrochord/types';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft, Info, Plus, X } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { AssetImageKey } from '@/constants/asset-images';
import {
  resolveShopImage,
  SELLER_PHOTO_OPTIONS,
} from '@/data/shop-catalog';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { useShopStore } from '@/stores/use-shop-store';
import { formatShopNaira } from '@/utils/format-shop-price';

const ORIGIN_TABS: readonly { key: ShopListingOriginTab; label: string }[] = [
  { key: 'harvest', label: 'From my harvest' },
  { key: 'processed', label: 'Processed goods' },
  { key: 'other', label: 'Other' },
];

const PRODUCT_CATEGORIES: readonly ShopProductCategory[] = [
  'Eggs',
  'Meat',
  'Grains',
  'Oils',
];

function createNewListingStyles(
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
    headerBar: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingVertical: AGROCHORD_SPACING.xs + 2,
    },
    backButton: {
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
    headerSpacer: {
      width: 38,
    },
    tabBar: {
      flexDirection: 'row' as const,
      paddingHorizontal: AGROCHORD_SPACING.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      gap: AGROCHORD_SPACING.md,
    },
    tabButton: {
      paddingVertical: AGROCHORD_SPACING.sm,
      borderBottomWidth: 2,
      borderBottomColor: 'transparent',
    },
    tabButtonSelected: {
      borderBottomColor: colors.primary,
    },
    tabText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 19,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: colors.textSecondary,
    },
    tabTextSelected: {
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    flexBody: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.md,
      paddingBottom: AGROCHORD_SPACING.xl,
      gap: AGROCHORD_SPACING.md,
    },
    fieldGroup: {
      gap: 6,
    },
    fieldLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    textInput: {
      height: 46,
      borderRadius: AGROCHORD_RADII.md,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: AGROCHORD_SPACING.sm + 2,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      color: colors.textPrimary,
    },
    twoColRow: {
      flexDirection: 'row' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    halfField: {
      flex: 1,
      gap: 6,
    },
    categoryChipRow: {
      flexDirection: 'row' as const,
      flexWrap: 'wrap' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    categoryChip: {
      height: 36,
      paddingHorizontal: AGROCHORD_SPACING.md,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    categoryChipSelected: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    categoryChipText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    categoryChipTextSelected: {
      color: colors.textOnPrimary,
    },
    photoRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      flexWrap: 'wrap' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    addPhotoTile: {
      width: 72,
      height: 64,
      borderRadius: AGROCHORD_RADII.md,
      backgroundColor: colors.surface,
      borderWidth: 1.5,
      borderStyle: 'dashed' as const,
      borderColor: colors.border,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    photoTileWrap: {
      width: 72,
      height: 64,
      borderRadius: AGROCHORD_RADII.md,
      position: 'relative' as const,
    },
    photoTileImage: {
      width: 72,
      height: 64,
      borderRadius: AGROCHORD_RADII.md,
      backgroundColor: colors.surfaceSecondary,
    },
    removePhotoBadge: {
      position: 'absolute' as const,
      top: -6,
      right: -6,
      width: 22,
      height: 22,
      borderRadius: 11,
      backgroundColor: colors.textSecondary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      borderWidth: 1.5,
      borderColor: colors.background,
    },
    photoPickerTray: {
      marginTop: 4,
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.md,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.xs + 2,
      gap: AGROCHORD_SPACING.xs,
    },
    photoPickerLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      color: colors.textSecondary,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
    },
    photoOptionStrip: {
      gap: AGROCHORD_SPACING.xs,
    },
    photoOptionButton: {
      width: 82,
      gap: 4,
      alignItems: 'center' as const,
    },
    photoOptionThumb: {
      width: 76,
      height: 54,
      borderRadius: AGROCHORD_RADII.sm,
      borderWidth: 2,
      borderColor: 'transparent',
    },
    photoOptionThumbSelected: {
      borderColor: colors.success,
    },
    photoOptionText: {
      fontSize: 11,
      color: colors.textSecondary,
      textAlign: 'center' as const,
    },
    radioList: {
      gap: AGROCHORD_SPACING.xs + 2,
    },
    radioRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
      paddingVertical: 4,
    },
    radioOuter: {
      width: 22,
      height: 22,
      borderRadius: 11,
      borderWidth: 2,
      borderColor: colors.border,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    radioOuterSelected: {
      borderColor: colors.success,
    },
    radioInner: {
      width: 11,
      height: 11,
      borderRadius: 6,
      backgroundColor: colors.success,
    },
    radioLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 21,
      color: colors.textPrimary,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
    },
    feeNoticeBox: {
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      backgroundColor: isDark ? colors.surfaceSecondary : '#DFEBD5',
      borderWidth: 1,
      borderColor: isDark ? colors.border : '#CEE0C1',
      padding: AGROCHORD_SPACING.sm + 2,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    feeNoticeText: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 19,
      color: colors.textPrimary,
    },
    validationErrorText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      color: colors.error,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
    },
    footerSafeArea: {
      backgroundColor: colors.background,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xs,
      paddingBottom: AGROCHORD_SPACING.md,
    },
    publishButton: {
      height: 52,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    publishButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
  };
}

export default function NewSellerListingScreen() {
  const router = useRouter();
  const { prefill } = useLocalSearchParams<{ prefill?: string }>();
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createNewListingStyles);

  const publishListing = useShopStore((state) => state.publishListing);

  const isEggPrefill = prefill === 'eggs';
  const [originTab, setOriginTab] = useState<ShopListingOriginTab>('harvest');
  const [productName, setProductName] = useState(
    isEggPrefill ? 'Farm Fresh Eggs' : '',
  );
  const [category, setCategory] = useState<ShopProductCategory>('Eggs');
  const [packLabel, setPackLabel] = useState(
    isEggPrefill ? 'Crate of 30' : '',
  );
  const [quantityText, setQuantityText] = useState(isEggPrefill ? '40' : '');
  const [priceText, setPriceText] = useState(isEggPrefill ? '4500' : '');
  const [selectedPhotos, setSelectedPhotos] = useState<AssetImageKey[]>(
    isEggPrefill ? ['asset-layer-hens'] : ['asset-layer-hens', 'featured-cattle'],
  );
  const [showPhotoPicker, setShowPhotoPicker] = useState(false);
  const [deliveryMode, setDeliveryMode] =
    useState<SellerDeliveryMode>('agrochord');
  const [validationMessage, setValidationMessage] = useState<string | null>(
    null,
  );

  const parsedPriceNaira = useMemo(() => {
    const digitsOnly = priceText.replace(/[^0-9]/g, '');
    return digitsOnly ? Number(digitsOnly) : 0;
  }, [priceText]);

  const parsedQuantity = useMemo(() => {
    const digitsOnly = quantityText.replace(/[^0-9]/g, '');
    return digitsOnly ? Number(digitsOnly) : 0;
  }, [quantityText]);

  const shopFeeKobo = useMemo(() => {
    const unitPriceNaira = parsedPriceNaira > 0 ? parsedPriceNaira : 4500;
    return Math.round(unitPriceNaira * 0.1) * 100;
  }, [parsedPriceNaira]);
  const [isPublishing, setIsPublishing] = useState(false);

  const handleTogglePhoto = (imageKey: AssetImageKey) => {
    setSelectedPhotos((currentPhotos) => {
      if (currentPhotos.includes(imageKey)) {
        return currentPhotos.filter((entry) => entry !== imageKey);
      }
      if (currentPhotos.length >= 4) {
        return currentPhotos;
      }
      return [...currentPhotos, imageKey];
    });
  };

  const handlePublish = async () => {
    if (isPublishing) {
      return;
    }
    if (!productName.trim()) {
      setValidationMessage('Enter a product name to continue.');
      return;
    }
    if (parsedQuantity <= 0) {
      setValidationMessage('Enter an available quantity greater than zero.');
      return;
    }
    if (parsedPriceNaira <= 0) {
      setValidationMessage('Enter a valid price per unit.');
      return;
    }

    setValidationMessage(null);
    setIsPublishing(true);
    try {
      await publishListing({
        name: productName.trim(),
        packLabel: packLabel.trim() || '1 unit',
        category,
        originTab,
        quantityAvailable: parsedQuantity,
        priceKobo: parsedPriceNaira * 100,
        imageKeys: selectedPhotos,
        deliveryMode,
      });
      router.replace('/shop/seller');
    } catch (error) {
      setValidationMessage(
        error instanceof Error
          ? error.message
          : 'Could not publish listing. Please try again.',
      );
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <View style={styles.screenContainer}>
      <SafeAreaView edges={['top']} style={styles.topSafeArea}>
        <View style={styles.headerBar}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backButton}
            hitSlop={8}
            accessibilityLabel="Back"
          >
            <ChevronLeft
              color={colors.textPrimary}
              size={22}
              strokeWidth={2.2}
            />
          </Pressable>
          <Text style={styles.headerTitle}>New Listing</Text>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.tabBar}>
          {ORIGIN_TABS.map((tab) => {
            const isSelected = originTab === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setOriginTab(tab.key)}
                style={[
                  styles.tabButton,
                  isSelected ? styles.tabButtonSelected : null,
                ]}
              >
                <Text
                  style={[
                    styles.tabText,
                    isSelected ? styles.tabTextSelected : null,
                  ]}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </SafeAreaView>

      <KeyboardAvoidingView
        style={styles.flexBody}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Product Name</Text>
            <TextInput
              value={productName}
              onChangeText={setProductName}
              placeholder="e.g. Fresh eggs"
              placeholderTextColor={colors.textMuted}
              style={styles.textInput}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Category</Text>
            <View style={styles.categoryChipRow}>
              {PRODUCT_CATEGORIES.map((itemCategory) => {
                const isSelected = category === itemCategory;
                return (
                  <Pressable
                    key={itemCategory}
                    onPress={() => setCategory(itemCategory)}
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
                      {itemCategory}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.twoColRow}>
            <View style={styles.halfField}>
              <Text style={styles.fieldLabel}>Quantity Available</Text>
              <TextInput
                value={quantityText}
                onChangeText={setQuantityText}
                placeholder="e.g. 100 crates"
                placeholderTextColor={colors.textMuted}
                keyboardType="number-pad"
                style={styles.textInput}
              />
            </View>

            <View style={styles.halfField}>
              <Text style={styles.fieldLabel}>Unit / Pack Size</Text>
              <TextInput
                value={packLabel}
                onChangeText={setPackLabel}
                placeholder="e.g. Crate of 30"
                placeholderTextColor={colors.textMuted}
                style={styles.textInput}
              />
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Price per Unit</Text>
            <TextInput
              value={priceText}
              onChangeText={setPriceText}
              placeholder="e.g. ₦4,500"
              placeholderTextColor={colors.textMuted}
              keyboardType="number-pad"
              style={styles.textInput}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Add Photos</Text>
            <View style={styles.photoRow}>
              <Pressable
                onPress={() =>
                  setShowPhotoPicker((currentOpen) => !currentOpen)
                }
                style={styles.addPhotoTile}
                accessibilityLabel="Select produce photos"
              >
                <Plus color={colors.textSecondary} size={22} />
              </Pressable>

              {selectedPhotos.map((imageKey) => (
                <View key={imageKey} style={styles.photoTileWrap}>
                  <Image
                    source={resolveShopImage(imageKey)}
                    style={styles.photoTileImage}
                    contentFit="cover"
                  />
                  <Pressable
                    onPress={() => handleTogglePhoto(imageKey)}
                    style={styles.removePhotoBadge}
                    hitSlop={6}
                    accessibilityLabel={`Remove ${imageKey}`}
                  >
                    <X
                      color={AGROCHORD_PALETTE.white}
                      size={12}
                      strokeWidth={2.8}
                    />
                  </Pressable>
                </View>
              ))}
            </View>

            {showPhotoPicker ? (
              <View style={styles.photoPickerTray}>
                <Text style={styles.photoPickerLabel}>
                  Select verified Agrochord farm photos (up to 4)
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.photoOptionStrip}
                >
                  {SELLER_PHOTO_OPTIONS.map((option) => {
                    const isSelected = selectedPhotos.includes(option.key);
                    return (
                      <Pressable
                        key={option.key}
                        onPress={() => handleTogglePhoto(option.key)}
                        style={styles.photoOptionButton}
                      >
                        <Image
                          source={resolveShopImage(option.key)}
                          style={[
                            styles.photoOptionThumb,
                            isSelected ? styles.photoOptionThumbSelected : null,
                          ]}
                          contentFit="cover"
                        />
                        <Text style={styles.photoOptionText} numberOfLines={1}>
                          {option.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            ) : null}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Delivery Options</Text>
            <View style={styles.radioList}>
              <Pressable
                onPress={() => setDeliveryMode('agrochord')}
                style={styles.radioRow}
              >
                <View
                  style={[
                    styles.radioOuter,
                    deliveryMode === 'agrochord'
                      ? styles.radioOuterSelected
                      : null,
                  ]}
                >
                  {deliveryMode === 'agrochord' ? (
                    <View style={styles.radioInner} />
                  ) : null}
                </View>
                <Text style={styles.radioLabel}>Agrochord delivers</Text>
              </Pressable>

              <Pressable
                onPress={() => setDeliveryMode('pickup')}
                style={styles.radioRow}
              >
                <View
                  style={[
                    styles.radioOuter,
                    deliveryMode === 'pickup'
                      ? styles.radioOuterSelected
                      : null,
                  ]}
                >
                  {deliveryMode === 'pickup' ? (
                    <View style={styles.radioInner} />
                  ) : null}
                </View>
                <Text style={styles.radioLabel}>Buyer collects</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.feeNoticeBox}>
            <Info color={colors.textPrimary} size={19} strokeWidth={2} />
            <Text style={styles.feeNoticeText}>
              Shop Fee: 10% ({formatShopNaira(shopFeeKobo)} per unit) applies
              when orders are delivered.
            </Text>
          </View>

          {validationMessage ? (
            <Text style={styles.validationErrorText}>{validationMessage}</Text>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>

      <SafeAreaView edges={['bottom']} style={styles.footerSafeArea}>
        <Pressable
          disabled={isPublishing}
          onPress={handlePublish}
          style={styles.publishButton}
        >
          <Text style={styles.publishButtonText}>
            {isPublishing ? 'Publishing...' : 'Publish Listing'}
          </Text>
        </Pressable>
      </SafeAreaView>
    </View>
  );
}

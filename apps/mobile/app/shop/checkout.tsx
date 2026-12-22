import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import type { ShopDeliveryOption, ShopPaymentMethod } from '@agrochord/types';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  ChevronLeft,
  CreditCard,
  MapPin,
  Wallet,
  X,
} from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SHOP_DELIVERY_FEES_KOBO } from '@/data/shop-catalog';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { useShopStore } from '@/stores/use-shop-store';
import { useWalletStore } from '@/stores/use-wallet-store';
import { formatShopNaira } from '@/utils/format-shop-price';

function createCheckoutStyles(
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
    scrollContent: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xs,
      paddingBottom: AGROCHORD_SPACING.xl,
      gap: AGROCHORD_SPACING.md,
    },
    sectionBlock: {
      gap: AGROCHORD_SPACING.xs + 2,
    },
    sectionHeaderRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
    },
    sectionHeading: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    editActionText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.success,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: 'hidden' as const,
    },
    addressRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      padding: AGROCHORD_SPACING.sm + 2,
      gap: AGROCHORD_SPACING.sm,
    },
    pinCircle: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    addressTextWrap: {
      flex: 1,
      gap: 2,
    },
    addressStreet: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 21,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    addressRegion: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 18,
      color: colors.textSecondary,
    },
    optionRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      paddingHorizontal: AGROCHORD_SPACING.sm + 2,
      paddingVertical: AGROCHORD_SPACING.sm + 2,
      gap: AGROCHORD_SPACING.sm,
    },
    optionDivider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
      marginHorizontal: AGROCHORD_SPACING.sm + 2,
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
    optionTextWrap: {
      flex: 1,
      gap: 2,
    },
    optionTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 21,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    optionSubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 17,
      color: colors.textSecondary,
    },
    optionPrice: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 21,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    paymentIconBadge: {
      width: 34,
      height: 34,
      borderRadius: AGROCHORD_RADII.sm,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    totalsCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.xs + 2,
    },
    summaryRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
    },
    summaryLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 20,
      color: colors.textSecondary,
    },
    summaryValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    totalLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg + 2,
      lineHeight: 26,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    totalValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg + 2,
      lineHeight: 26,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    warningText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 18,
      color: colors.error,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
    },
    footerSafeArea: {
      backgroundColor: colors.background,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xs,
      paddingBottom: AGROCHORD_SPACING.md,
    },
    placeOrderButton: {
      height: 52,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    placeOrderDisabled: {
      backgroundColor: colors.surfaceSecondary,
    },
    placeOrderText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
    placeOrderTextDisabled: {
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
      gap: AGROCHORD_SPACING.sm + 2,
    },
    modalHeader: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
    },
    modalTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg,
      lineHeight: 24,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    inputLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textSecondary,
    },
    textInput: {
      height: 44,
      borderRadius: AGROCHORD_RADII.md,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
      paddingHorizontal: AGROCHORD_SPACING.sm,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      color: colors.textPrimary,
    },
    saveButton: {
      marginTop: AGROCHORD_SPACING.xs,
      height: 46,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    saveButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
  };
}

export default function ShopCheckoutScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createCheckoutStyles);

  const products = useShopStore((state) => state.products);
  const cartItems = useShopStore((state) => state.cartItems);
  const deliveryAddress = useShopStore((state) => state.deliveryAddress);
  const setDeliveryAddress = useShopStore((state) => state.setDeliveryAddress);
  const placeOrder = useShopStore((state) => state.placeOrder);

  const walletBalanceKobo = useWalletStore((state) => state.balanceKobo);
  const syncAll = useWalletStore((state) => state.syncAll);

  useFocusEffect(
    useCallback(() => {
      void syncAll();
    }, [syncAll]),
  );

  const [deliveryOption, setDeliveryOption] =
    useState<ShopDeliveryOption>('standard');
  const [paymentMethod, setPaymentMethod] =
    useState<ShopPaymentMethod>('wallet');
  const [addressModalVisible, setAddressModalVisible] = useState(false);
  const [draftStreet, setDraftStreet] = useState(deliveryAddress.street);
  const [draftRegion, setDraftRegion] = useState(deliveryAddress.region);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  const subtotalKobo = useMemo(() => {
    return cartItems.reduce((runningTotal, cartEntry) => {
      const product = products.find(
        (candidate) => candidate.id === cartEntry.productId,
      );
      if (!product) {
        return runningTotal;
      }
      return runningTotal + product.priceKobo * cartEntry.quantity;
    }, 0);
  }, [cartItems, products]);

  const deliveryFeeKobo = SHOP_DELIVERY_FEES_KOBO[deliveryOption];
  const totalKobo = subtotalKobo + deliveryFeeKobo;
  const hasInsufficientWalletFunds =
    paymentMethod === 'wallet' && walletBalanceKobo < totalKobo;
  const canPlaceOrder =
    !isPlacingOrder &&
    cartItems.length > 0 &&
    !hasInsufficientWalletFunds;

  const handleOpenAddressModal = () => {
    setDraftStreet(deliveryAddress.street);
    setDraftRegion(deliveryAddress.region);
    setAddressModalVisible(true);
  };

  const handleSaveAddress = () => {
    const trimmedStreet = draftStreet.trim();
    const trimmedRegion = draftRegion.trim();
    if (!trimmedStreet || !trimmedRegion) {
      return;
    }
    setDeliveryAddress({
      street: trimmedStreet,
      region: trimmedRegion,
    });
    setAddressModalVisible(false);
  };

  const handlePlaceOrder = async () => {
    if (!canPlaceOrder) {
      return;
    }
    if (paymentMethod === 'card_transfer') {
      Alert.alert(
        'Card & Transfer Coming Soon',
        'Card and bank transfer payments will be available when Paystack is connected. Please choose Agrochord Wallet.',
      );
      return;
    }

    setIsPlacingOrder(true);
    try {
      const createdOrder = await placeOrder({ deliveryOption, paymentMethod });
      if (createdOrder) {
        router.replace('/shop/order-success');
      }
    } catch (error) {
      Alert.alert(
        'Checkout Failed',
        error instanceof Error
          ? error.message
          : 'Could not place your order. Please try again.',
      );
    } finally {
      setIsPlacingOrder(false);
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
            accessibilityLabel="Back to cart"
          >
            <ChevronLeft
              color={colors.textPrimary}
              size={22}
              strokeWidth={2.2}
            />
          </Pressable>
          <Text style={styles.headerTitle}>Checkout</Text>
          <View style={styles.headerSpacer} />
        </View>
      </SafeAreaView>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionHeading}>Delivery Address</Text>
            <Pressable onPress={handleOpenAddressModal} hitSlop={8}>
              <Text style={styles.editActionText}>Edit</Text>
            </Pressable>
          </View>

          <View style={styles.card}>
            <View style={styles.addressRow}>
              <View style={styles.pinCircle}>
                <MapPin color={colors.success} size={18} strokeWidth={2.2} />
              </View>
              <View style={styles.addressTextWrap}>
                <Text style={styles.addressStreet}>
                  {deliveryAddress.street}
                </Text>
                <Text style={styles.addressRegion}>
                  {deliveryAddress.region}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <Text style={styles.sectionHeading}>Delivery Option</Text>
          <View style={styles.card}>
            <Pressable
              onPress={() => setDeliveryOption('standard')}
              style={styles.optionRow}
            >
              <View
                style={[
                  styles.radioOuter,
                  deliveryOption === 'standard'
                    ? styles.radioOuterSelected
                    : null,
                ]}
              >
                {deliveryOption === 'standard' ? (
                  <View style={styles.radioInner} />
                ) : null}
              </View>
              <View style={styles.optionTextWrap}>
                <Text style={styles.optionTitle}>Standard Delivery</Text>
                <Text style={styles.optionSubtitle}>2–3 days</Text>
              </View>
              <Text style={styles.optionPrice}>
                {formatShopNaira(SHOP_DELIVERY_FEES_KOBO.standard)}
              </Text>
            </Pressable>

            <View style={styles.optionDivider} />

            <Pressable
              onPress={() => setDeliveryOption('express')}
              style={styles.optionRow}
            >
              <View
                style={[
                  styles.radioOuter,
                  deliveryOption === 'express'
                    ? styles.radioOuterSelected
                    : null,
                ]}
              >
                {deliveryOption === 'express' ? (
                  <View style={styles.radioInner} />
                ) : null}
              </View>
              <View style={styles.optionTextWrap}>
                <Text style={styles.optionTitle}>Express Delivery</Text>
                <Text style={styles.optionSubtitle}>Next day</Text>
              </View>
              <Text style={styles.optionPrice}>
                {formatShopNaira(SHOP_DELIVERY_FEES_KOBO.express)}
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <Text style={styles.sectionHeading}>Payment Method</Text>
          <View style={styles.card}>
            <Pressable
              onPress={() => setPaymentMethod('wallet')}
              style={styles.optionRow}
            >
              <View
                style={[
                  styles.radioOuter,
                  paymentMethod === 'wallet' ? styles.radioOuterSelected : null,
                ]}
              >
                {paymentMethod === 'wallet' ? (
                  <View style={styles.radioInner} />
                ) : null}
              </View>
              <View style={styles.paymentIconBadge}>
                <Wallet color={colors.success} size={18} strokeWidth={2.1} />
              </View>
              <View style={styles.optionTextWrap}>
                <Text style={styles.optionTitle}>Agrochord Wallet</Text>
                <Text style={styles.optionSubtitle}>
                  Balance: {formatShopNaira(walletBalanceKobo)}
                </Text>
              </View>
            </Pressable>

            <View style={styles.optionDivider} />

            <Pressable
              onPress={() => setPaymentMethod('card_transfer')}
              style={styles.optionRow}
            >
              <View
                style={[
                  styles.radioOuter,
                  paymentMethod === 'card_transfer'
                    ? styles.radioOuterSelected
                    : null,
                ]}
              >
                {paymentMethod === 'card_transfer' ? (
                  <View style={styles.radioInner} />
                ) : null}
              </View>
              <View style={styles.paymentIconBadge}>
                <CreditCard
                  color={colors.textPrimary}
                  size={18}
                  strokeWidth={2}
                />
              </View>
              <View style={styles.optionTextWrap}>
                <Text style={styles.optionTitle}>Card or Bank Transfer</Text>
                <Text style={styles.optionSubtitle}>
                  Pay securely with card or instant bank transfer
                </Text>
              </View>
            </Pressable>
          </View>

          {hasInsufficientWalletFunds ? (
            <Text style={styles.warningText}>
              Wallet balance is lower than the order total. Choose Card or Bank
              Transfer to continue.
            </Text>
          ) : null}
        </View>

        <View style={styles.totalsCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>
              {formatShopNaira(subtotalKobo)}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Delivery Fee</Text>
            <Text style={styles.summaryValue}>
              {formatShopNaira(deliveryFeeKobo)}
            </Text>
          </View>
          <View style={styles.optionDivider} />
          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{formatShopNaira(totalKobo)}</Text>
          </View>
        </View>
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.footerSafeArea}>
        <Pressable
          disabled={!canPlaceOrder}
          onPress={handlePlaceOrder}
          style={[
            styles.placeOrderButton,
            !canPlaceOrder ? styles.placeOrderDisabled : null,
          ]}
        >
          <Text
            style={[
              styles.placeOrderText,
              !canPlaceOrder ? styles.placeOrderTextDisabled : null,
            ]}
          >
            {isPlacingOrder ? 'Placing Order...' : 'Place Order'}
          </Text>
        </Pressable>
      </SafeAreaView>

      <Modal
        visible={addressModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setAddressModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Delivery Address</Text>
              <Pressable
                onPress={() => setAddressModalVisible(false)}
                hitSlop={8}
                accessibilityLabel="Close address editor"
              >
                <X color={colors.textSecondary} size={20} />
              </Pressable>
            </View>

            <View style={{ gap: 6 }}>
              <Text style={styles.inputLabel}>Street Address</Text>
              <TextInput
                value={draftStreet}
                onChangeText={setDraftStreet}
                placeholder="12 Farm Road, Enugu"
                placeholderTextColor={colors.textMuted}
                style={styles.textInput}
              />
            </View>

            <View style={{ gap: 6 }}>
              <Text style={styles.inputLabel}>State & Country</Text>
              <TextInput
                value={draftRegion}
                onChangeText={setDraftRegion}
                placeholder="Enugu State, Nigeria"
                placeholderTextColor={colors.textMuted}
                style={styles.textInput}
              />
            </View>

            <Pressable onPress={handleSaveAddress} style={styles.saveButton}>
              <Text style={styles.saveButtonText}>Save Address</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

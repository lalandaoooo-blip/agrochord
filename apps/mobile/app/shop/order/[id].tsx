import {
  AGROCHORD_PALETTE,
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import { ShopOrderLifecycleStatus } from '@agrochord/types';
import { Image } from 'expo-image';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import {
  Calendar,
  Check,
  ChevronLeft,
  MapPin,
  Phone,
  X,
} from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { resolveShopImage } from '@/data/shop-catalog';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { useShopStore } from '@/stores/use-shop-store';
import { formatShopNaira } from '@/utils/format-shop-price';

function createTrackOrderStyles(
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
      paddingBottom: AGROCHORD_SPACING.xxl,
      gap: AGROCHORD_SPACING.md,
    },
    referenceBanner: {
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      backgroundColor: isDark ? colors.surfaceSecondary : '#DFEBD5',
      borderWidth: 1,
      borderColor: isDark ? colors.border : '#CEE0C1',
      padding: AGROCHORD_SPACING.md,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    referenceCaption: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 16,
      color: colors.textSecondary,
    },
    referenceCode: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xl,
      lineHeight: 28,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      marginTop: 2,
    },
    arrivalBlock: {
      alignItems: 'flex-end' as const,
      gap: 4,
    },
    arrivalText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 19,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    timelineCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
    },
    stageRow: {
      flexDirection: 'row' as const,
      alignItems: 'stretch' as const,
      gap: AGROCHORD_SPACING.sm + 2,
    },
    indicatorColumn: {
      width: 28,
      alignItems: 'center' as const,
    },
    completedDot: {
      width: 26,
      height: 26,
      borderRadius: 13,
      backgroundColor: colors.success,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    currentOuterDot: {
      width: 26,
      height: 26,
      borderRadius: 13,
      backgroundColor: colors.successSoft,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    currentInnerDot: {
      width: 12,
      height: 12,
      borderRadius: 6,
      backgroundColor: colors.success,
    },
    upcomingDot: {
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: colors.surfaceSecondary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    connectorLine: {
      width: 2,
      flex: 1,
      minHeight: 28,
      backgroundColor: colors.border,
      marginVertical: 3,
    },
    connectorLineActive: {
      backgroundColor: colors.success,
    },
    stageTextWrap: {
      flex: 1,
      paddingBottom: AGROCHORD_SPACING.md + 2,
      gap: 2,
    },
    stageTextLast: {
      paddingBottom: 2,
    },
    stageTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 21,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    stageTitleUpcoming: {
      color: colors.textSecondary,
    },
    stageSubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 17,
      color: colors.textSecondary,
    },
    sectionBlock: {
      gap: AGROCHORD_SPACING.xs + 2,
    },
    sectionHeading: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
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
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.surfaceSecondary,
    },
    sellerTextWrap: {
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
    sellerLocation: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 16,
      color: colors.textSecondary,
    },
    contactButton: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 6,
      borderRadius: AGROCHORD_RADII.pill,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
      paddingHorizontal: AGROCHORD_SPACING.sm + 2,
      paddingVertical: 7,
    },
    contactButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    itemsListCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.sm + 2,
      gap: AGROCHORD_SPACING.sm,
    },
    orderItemRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    itemThumb: {
      width: 58,
      height: 50,
      borderRadius: AGROCHORD_RADII.sm + 2,
      backgroundColor: colors.surfaceSecondary,
    },
    itemTextWrap: {
      flex: 1,
      gap: 2,
    },
    itemName: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    itemPackMeta: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 16,
      color: colors.textSecondary,
    },
    itemPrice: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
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
    modalTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg,
      lineHeight: 24,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    modalDetailText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 21,
      color: colors.textSecondary,
    },
    modalPhoneBox: {
      borderRadius: AGROCHORD_RADII.md,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.sm + 2,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    modalPhoneValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    modalCloseButton: {
      height: 46,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    modalCloseText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
  };
}

export default function ShopTrackOrderScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createTrackOrderStyles);

  const orders = useShopStore((state) => state.orders);
  const orderStatusById = useShopStore((state) => state.orderStatusById);
  const fetchOrderDetail = useShopStore((state) => state.fetchOrderDetail);
  const confirmOrderDelivery = useShopStore(
    (state) => state.confirmOrderDelivery,
  );
  const cancelOrder = useShopStore((state) => state.cancelOrder);
  const [contactVisible, setContactVisible] = useState(false);
  const [isMutatingOrder, setIsMutatingOrder] = useState(false);

  const targetOrderId = typeof id === 'string' ? id : '';

  useFocusEffect(
    useCallback(() => {
      if (targetOrderId) {
        void fetchOrderDetail(targetOrderId);
      }
    }, [fetchOrderDetail, targetOrderId]),
  );

  const order = useMemo(
    () => orders.find((entry) => entry.id === targetOrderId) ?? null,
    [orders, targetOrderId],
  );

  if (!order) {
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
            <Text style={styles.headerTitle}>Track Order</Text>
            <View style={styles.headerSpacer} />
          </View>
        </SafeAreaView>
      </View>
    );
  }

  const lifecycleStatus = orderStatusById[order.id];
  const canConfirmDelivery =
    lifecycleStatus === ShopOrderLifecycleStatus.PLACED ||
    lifecycleStatus === ShopOrderLifecycleStatus.PACKED ||
    lifecycleStatus === ShopOrderLifecycleStatus.IN_TRANSIT;
  const canCancelOrder =
    lifecycleStatus === ShopOrderLifecycleStatus.PLACED ||
    lifecycleStatus === ShopOrderLifecycleStatus.PACKED;

  const handleConfirmDelivery = async () => {
    if (isMutatingOrder) {
      return;
    }
    setIsMutatingOrder(true);
    try {
      await confirmOrderDelivery(order.id);
      Alert.alert(
        'Delivery Confirmed',
        'Thank you! Seller funds have been released from escrow.',
      );
    } catch (error) {
      Alert.alert(
        'Unable to Confirm',
        error instanceof Error
          ? error.message
          : 'Could not confirm order delivery.',
      );
    } finally {
      setIsMutatingOrder(false);
    }
  };

  const handleCancelOrder = async () => {
    if (isMutatingOrder) {
      return;
    }
    setIsMutatingOrder(true);
    try {
      await cancelOrder(order.id);
      Alert.alert(
        'Order Cancelled',
        'Your payment has been refunded to your wallet and stock was restored.',
      );
    } catch (error) {
      Alert.alert(
        'Unable to Cancel',
        error instanceof Error ? error.message : 'Could not cancel this order.',
      );
    } finally {
      setIsMutatingOrder(false);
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
          <Text style={styles.headerTitle}>Track Order</Text>
          <View style={styles.headerSpacer} />
        </View>
      </SafeAreaView>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.referenceBanner}>
          <View>
            <Text style={styles.referenceCaption}>Order Reference</Text>
            <Text selectable style={styles.referenceCode}>
              {order.referenceCode}
            </Text>
          </View>

          <View style={styles.arrivalBlock}>
            <Calendar color={colors.success} size={18} strokeWidth={2.1} />
            <Text style={styles.arrivalText}>{order.arrivalBannerLabel}</Text>
          </View>
        </View>

        <View style={styles.timelineCard}>
          {order.stages.map((stage, stageIndex) => {
            const isLast = stageIndex === order.stages.length - 1;
            const isConnectorActive =
              stage.state === 'completed' || stage.state === 'current';

            return (
              <View key={stage.key} style={styles.stageRow}>
                <View style={styles.indicatorColumn}>
                  {stage.state === 'completed' ? (
                    <View style={styles.completedDot}>
                      <Check
                        color={AGROCHORD_PALETTE.white}
                        size={14}
                        strokeWidth={3}
                      />
                    </View>
                  ) : stage.state === 'current' ? (
                    <View style={styles.currentOuterDot}>
                      <View style={styles.currentInnerDot} />
                    </View>
                  ) : (
                    <View style={styles.upcomingDot} />
                  )}

                  {!isLast ? (
                    <View
                      style={[
                        styles.connectorLine,
                        isConnectorActive ? styles.connectorLineActive : null,
                      ]}
                    />
                  ) : null}
                </View>

                <View
                  style={[
                    styles.stageTextWrap,
                    isLast ? styles.stageTextLast : null,
                  ]}
                >
                  <Text
                    style={[
                      styles.stageTitle,
                      stage.state === 'upcoming'
                        ? styles.stageTitleUpcoming
                        : null,
                    ]}
                  >
                    {stage.title}
                  </Text>
                  <Text style={styles.stageSubtitle}>{stage.subtitle}</Text>
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.sectionBlock}>
          <Text style={styles.sectionHeading}>Seller Details</Text>
          <View style={styles.sellerCard}>
            <Image
              source={resolveShopImage(order.seller.avatarImageKey)}
              style={styles.sellerAvatar}
              contentFit="cover"
            />
            <View style={styles.sellerTextWrap}>
              <Text style={styles.sellerName}>{order.seller.name}</Text>
              <View style={styles.sellerLocationRow}>
                <MapPin color={colors.textSecondary} size={13} />
                <Text style={styles.sellerLocation}>
                  {order.seller.location}
                </Text>
              </View>
            </View>
            <Pressable
              onPress={() => setContactVisible(true)}
              style={styles.contactButton}
            >
              <Phone color={colors.textPrimary} size={14} strokeWidth={2.1} />
              <Text style={styles.contactButtonText}>Contact</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <Text style={styles.sectionHeading}>Items</Text>
          <View style={styles.itemsListCard}>
            {order.items.map((orderItem) => (
              <View key={orderItem.productId} style={styles.orderItemRow}>
                <Image
                  source={resolveShopImage(orderItem.imageKey)}
                  style={styles.itemThumb}
                  contentFit="cover"
                />
                <View style={styles.itemTextWrap}>
                  <Text style={styles.itemName} numberOfLines={1}>
                    {orderItem.name}
                  </Text>
                  <Text style={styles.itemPackMeta}>
                    {orderItem.packLabel} × {orderItem.quantity}
                  </Text>
                </View>
                <Text style={styles.itemPrice}>
                  {formatShopNaira(orderItem.unitPriceKobo * orderItem.quantity)}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {canConfirmDelivery || canCancelOrder ? (
          <View style={styles.sectionBlock}>
            {canConfirmDelivery ? (
              <Pressable
                disabled={isMutatingOrder}
                onPress={handleConfirmDelivery}
                style={styles.modalCloseButton}
              >
                <Text style={styles.modalCloseText}>
                  {isMutatingOrder ? 'Updating...' : 'Confirm Delivery'}
                </Text>
              </Pressable>
            ) : null}

            {canCancelOrder ? (
              <Pressable
                disabled={isMutatingOrder}
                onPress={handleCancelOrder}
                style={styles.contactButton}
              >
                <Text style={styles.contactButtonText}>
                  Cancel & Refund to Wallet
                </Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </ScrollView>

      <Modal
        visible={contactVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setContactVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Contact Seller</Text>
              <Pressable
                onPress={() => setContactVisible(false)}
                hitSlop={8}
                accessibilityLabel="Close seller contact"
              >
                <X color={colors.textSecondary} size={20} />
              </Pressable>
            </View>
            <Text style={styles.modalDetailText}>
              Reach {order.seller.name} ({order.seller.farmName}) regarding
              dispatch or pickup for {order.referenceCode}.
            </Text>
            <View style={styles.modalPhoneBox}>
              <Phone color={colors.success} size={18} />
              <Text selectable style={styles.modalPhoneValue}>
                {order.seller.phoneDisplay}
              </Text>
            </View>
            <Pressable
              onPress={() => setContactVisible(false)}
              style={styles.modalCloseButton}
            >
              <Text style={styles.modalCloseText}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import type { SellerListing } from '@agrochord/types';
import { Image } from 'expo-image';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  ChevronLeft,
  ChevronRight,
  Leaf,
  Plus,
  ShoppingCart,
  Store,
  X,
} from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { resolveShopImage } from '@/data/shop-catalog';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { useShopStore } from '@/stores/use-shop-store';
import { formatShopNaira } from '@/utils/format-shop-price';

function createSellerDashboardStyles(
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
    headerWrap: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xs,
      paddingBottom: AGROCHORD_SPACING.sm,
      gap: AGROCHORD_SPACING.xs,
    },
    backRow: {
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
    headerSpacer: {
      width: 36,
    },
    headerSubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 20,
      color: colors.textSecondary,
      textAlign: 'center' as const,
    },
    scrollContent: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xs,
      paddingBottom: AGROCHORD_SPACING.xxl,
      gap: AGROCHORD_SPACING.md,
    },
    statsRow: {
      flexDirection: 'row' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    statCard: {
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      paddingVertical: AGROCHORD_SPACING.md,
      paddingHorizontal: AGROCHORD_SPACING.sm,
      alignItems: 'center' as const,
      gap: 4,
    },
    statLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 19,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
      textAlign: 'center' as const,
    },
    statValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xxl,
      lineHeight: 34,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    newListingButton: {
      height: 50,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.primary,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: 6,
    },
    newListingText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
    harvestBanner: {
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
    harvestIconWrap: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: isDark ? colors.brandForest : '#C9DFBA',
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    harvestTextWrap: {
      flex: 1,
      gap: 2,
    },
    harvestTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    harvestSubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 16,
      color: colors.textSecondary,
    },
    listingsSection: {
      gap: AGROCHORD_SPACING.sm,
    },
    sectionHeaderRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
    },
    sectionTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg + 1,
      lineHeight: 25,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    seeAllText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 19,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.success,
    },
    listingRowCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.sm,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    listingThumb: {
      width: 68,
      height: 54,
      borderRadius: AGROCHORD_RADII.md,
      backgroundColor: colors.surfaceSecondary,
    },
    listingInfo: {
      flex: 1,
      gap: 3,
    },
    listingName: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 21,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    listingMetaActive: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 17,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: colors.success,
    },
    listingMetaSoldOut: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 17,
      color: colors.textSecondary,
    },
    emptyCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.lg,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    emptyTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    emptySubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      color: colors.textSecondary,
      textAlign: 'center' as const,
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
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      flexShrink: 1,
    },
    modalMetaText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      color: colors.textSecondary,
    },
    modalActions: {
      gap: AGROCHORD_SPACING.xs + 2,
    },
    modalPrimaryButton: {
      height: 46,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    modalPrimaryText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
    modalSecondaryButton: {
      height: 44,
      borderRadius: AGROCHORD_RADII.pill,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    modalSecondaryText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
  };
}

export default function SellerDashboardScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createSellerDashboardStyles);

  const userListings = useShopStore((state) => state.userListings);
  const refreshMyListings = useShopStore((state) => state.refreshMyListings);
  const toggleListingStatus = useShopStore(
    (state) => state.toggleListingStatus,
  );

  useFocusEffect(
    useCallback(() => {
      void refreshMyListings();
    }, [refreshMyListings]),
  );

  const [showAllListings, setShowAllListings] = useState(false);
  const [selectedListing, setSelectedListing] = useState<SellerListing | null>(
    null,
  );

  const activeListingsCount = useMemo(
    () =>
      userListings.filter((listing) => listing.status === 'active').length,
    [userListings],
  );

  const ordersWaitingCount = useMemo(
    () =>
      userListings.reduce(
        (runningCount, listing) => runningCount + listing.ordersWaiting,
        0,
      ),
    [userListings],
  );

  const displayedListings = useMemo(
    () => (showAllListings ? userListings : userListings.slice(0, 3)),
    [showAllListings, userListings],
  );

  const ctaIconColor = colors.textOnPrimary;

  return (
    <View style={styles.screenContainer}>
      <SafeAreaView edges={['top']} style={styles.topSafeArea}>
        <View style={styles.headerWrap}>
          <View style={styles.backRow}>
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
            <Text style={styles.headerTitle}>Sell on Agrochord</Text>
            <View style={styles.headerSpacer} />
          </View>
          <Text style={styles.headerSubtitle}>
            Turn your harvest into income
          </Text>
        </View>
      </SafeAreaView>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Store color={colors.success} size={22} strokeWidth={2} />
            <Text style={styles.statLabel}>Active Listings</Text>
            <Text style={styles.statValue}>{activeListingsCount}</Text>
          </View>

          <View style={styles.statCard}>
            <ShoppingCart color={colors.success} size={22} strokeWidth={2} />
            <Text style={styles.statLabel}>Orders Waiting</Text>
            <Text style={styles.statValue}>{ordersWaitingCount}</Text>
          </View>
        </View>

        <Pressable
          onPress={() => router.push('/shop/seller/new')}
          style={styles.newListingButton}
        >
          <Plus color={ctaIconColor} size={18} strokeWidth={2.6} />
          <Text style={styles.newListingText}>New Listing</Text>
        </Pressable>

        <Pressable
          onPress={() =>
            router.push({
              pathname: '/shop/seller/new',
              params: { prefill: 'eggs' },
            })
          }
          style={styles.harvestBanner}
        >
          <View style={styles.harvestIconWrap}>
            <Leaf color={colors.success} size={19} strokeWidth={2.1} />
          </View>
          <View style={styles.harvestTextWrap}>
            <Text style={styles.harvestTitle}>Get ready-to-collect harvest</Text>
            <Text style={styles.harvestSubtitle}>
              List your produce and reach more buyers.
            </Text>
          </View>
          <ChevronRight color={colors.textSecondary} size={18} />
        </Pressable>

        <View style={styles.listingsSection}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Your Listings</Text>
            {userListings.length > 3 ? (
              <Pressable
                onPress={() =>
                  setShowAllListings((previousValue) => !previousValue)
                }
                hitSlop={8}
              >
                <Text style={styles.seeAllText}>
                  {showAllListings ? 'Show less' : 'See all >'}
                </Text>
              </Pressable>
            ) : null}
          </View>

          {displayedListings.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>No active listings yet</Text>
              <Text style={styles.emptySubtitle}>
                Tap "+ New Listing" above to publish your first produce item to
                the Agrochord Shop.
              </Text>
            </View>
          ) : (
            displayedListings.map((listing) => (
              <Pressable
                key={listing.id}
                onPress={() => setSelectedListing(listing)}
                style={styles.listingRowCard}
              >
                <Image
                  source={resolveShopImage(listing.imageKeys[0] ?? 'asset-layer-hens')}
                  style={styles.listingThumb}
                  contentFit="cover"
                />
                <View style={styles.listingInfo}>
                  <Text style={styles.listingName} numberOfLines={1}>
                    {listing.name}
                  </Text>
                  <Text
                    style={
                      listing.status === 'active'
                        ? styles.listingMetaActive
                        : styles.listingMetaSoldOut
                    }
                  >
                    {listing.status === 'active'
                      ? `${listing.quantityAvailable} left · Active`
                      : 'Sold out'}
                  </Text>
                </View>
                <ChevronRight color={colors.textSecondary} size={18} />
              </Pressable>
            ))
          )}
        </View>
      </ScrollView>

      <Modal
        visible={selectedListing !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedListing(null)}
      >
        <View style={styles.modalOverlay}>
          {selectedListing ? (
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle} numberOfLines={1}>
                  {selectedListing.name}
                </Text>
                <Pressable
                  onPress={() => setSelectedListing(null)}
                  hitSlop={8}
                  accessibilityLabel="Close listing actions"
                >
                  <X color={colors.textSecondary} size={20} />
                </Pressable>
              </View>

              <Text style={styles.modalMetaText}>
                {selectedListing.packLabel} ·{' '}
                {formatShopNaira(selectedListing.priceKobo)} ·{' '}
                {selectedListing.status === 'active' ? 'Active' : 'Sold out'}
              </Text>

              <View style={styles.modalActions}>
                <Pressable
                  onPress={() => {
                    const targetProductId = selectedListing.productId;
                    setSelectedListing(null);
                    router.push({
                      pathname: '/shop/[id]',
                      params: { id: targetProductId },
                    });
                  }}
                  style={styles.modalPrimaryButton}
                >
                  <Text style={styles.modalPrimaryText}>View in Shop</Text>
                </Pressable>

                <Pressable
                  onPress={async () => {
                    const targetId = selectedListing.id;
                    setSelectedListing(null);
                    try {
                      await toggleListingStatus(targetId);
                    } catch (error) {
                      Alert.alert(
                        'Update Failed',
                        error instanceof Error
                          ? error.message
                          : 'Could not update listing status.',
                      );
                    }
                  }}
                  style={styles.modalSecondaryButton}
                >
                  <Text style={styles.modalSecondaryText}>
                    {selectedListing.status === 'active'
                      ? 'Mark as Sold out'
                      : 'Re-activate Listing'}
                  </Text>
                </Pressable>
              </View>
            </View>
          ) : null}
        </View>
      </Modal>
    </View>
  );
}

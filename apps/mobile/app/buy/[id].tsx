import {
  AGROCHORD_PALETTE,
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { formatNaira } from '@agrochord/types';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowRight, Check, Wallet } from 'lucide-react-native';
import { ApiClientError } from '@agrochord/api-client';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BuyHeroSection } from '@/components/buy/buy-hero-section';
import { BuyTopBar } from '@/components/buy/buy-top-bar';
import { CostBreakdownCard } from '@/components/buy/cost-breakdown-card';
import { CropAmountSection } from '@/components/buy/crop-amount-section';
import { LandSubscriptionSection } from '@/components/buy/land-subscription-section';
import { LivestockQuantitySection } from '@/components/buy/livestock-quantity-section';
import { PlantationLeaseSection } from '@/components/buy/plantation-lease-section';
import { PossibleOutcomesCard } from '@/components/buy/possible-outcomes-card';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { PLANTATION_LEASE_OPTIONS, useBuyAsset } from '@/hooks/use-buy-asset';

function createBuyScreenStyles(colors: AgrochordThemeColors) {
  return {
    screenContainer: {
      flex: 1,
      backgroundColor: colors.brandForest,
    },
    sheetBody: {
      flex: 1,
      backgroundColor: colors.surface,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      overflow: 'hidden' as const,
    },
    keyboardWrap: {
      flex: 1,
    },
    scrollContent: {
      paddingBottom: AGROCHORD_SPACING.xl,
      gap: AGROCHORD_SPACING.md,
    },
    contentBody: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.md,
    },
    walletRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      backgroundColor: colors.surfaceSecondary,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingVertical: AGROCHORD_SPACING.sm + 2,
      gap: AGROCHORD_SPACING.sm,
    },
    walletRowInsufficient: {
      backgroundColor: colors.errorSoft,
      borderColor: colors.error,
    },
    walletLeft: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs + 2,
    },
    walletLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: colors.textSecondary,
    },
    walletBalanceValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 19,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    walletBalanceError: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 19,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.error,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    termsRow: {
      flexDirection: 'row' as const,
      alignItems: 'flex-start' as const,
      gap: AGROCHORD_SPACING.sm,
      paddingHorizontal: 2,
    },
    checkboxBox: {
      width: 22,
      height: 22,
      borderRadius: 6,
      borderWidth: 1.5,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      marginTop: 1,
    },
    checkboxBoxChecked: {
      backgroundColor: colors.success,
      borderColor: colors.success,
    },
    termsTextWrap: {
      flex: 1,
      gap: 2,
    },
    termsText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 18,
      color: colors.textSecondary,
    },
    learnMoreText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.success,
    },
    bottomSafeArea: {
      backgroundColor: colors.surface,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.sm,
      paddingBottom: AGROCHORD_SPACING.xs,
    },
    ctaButton: {
      backgroundColor: colors.primary,
      borderRadius: AGROCHORD_RADII.pill,
      paddingVertical: AGROCHORD_SPACING.sm + 4,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    ctaButtonDisabled: {
      backgroundColor: colors.surfaceSecondary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    ctaText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
    ctaTextDisabled: {
      color: colors.textMuted,
    },
    modalBackdrop: {
      flex: 1,
      backgroundColor: 'rgba(9, 47, 32, 0.55)',
      justifyContent: 'center' as const,
      paddingHorizontal: AGROCHORD_SPACING.lg,
    },
    modalCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.xl,
      borderCurve: 'continuous' as const,
      padding: AGROCHORD_SPACING.lg,
      gap: AGROCHORD_SPACING.sm + 2,
      borderWidth: 1,
      borderColor: colors.border,
    },
    modalTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    modalBodyText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 20,
      color: colors.textSecondary,
    },
    modalButton: {
      backgroundColor: colors.primary,
      borderRadius: AGROCHORD_RADII.pill,
      paddingVertical: AGROCHORD_SPACING.sm + 2,
      alignItems: 'center' as const,
      marginTop: AGROCHORD_SPACING.xs,
    },
    modalButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 19,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
  };
}

export default function BuyAssetScreen() {
  const { id, qty } = useLocalSearchParams<{ id?: string; qty?: string }>();
  const router = useRouter();
  const { colors } = useAppTheme();
  const buyStyles = useThemedStyles(createBuyScreenStyles);

  const assetId = typeof id === 'string' ? id : 'cattle';
  const parsedQty =
    typeof qty === 'string' ? Number.parseInt(qty, 10) : undefined;
  const checkout = useBuyAsset(assetId, parsedQty);

  const handleConfirmPurchase = async () => {
    if (!checkout.canSubmitOrder) {
      return;
    }
    try {
      await checkout.submitOrder();
      router.replace('/buy/success');
    } catch (error) {
      if (
        error instanceof ApiClientError &&
        (error.code === 'LAND_SUBSCRIPTION_REQUIRED' ||
          error.code === 'INSUFFICIENT_LAND_CAPACITY')
      ) {
        Alert.alert('Farmland Space Needed', error.message, [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Manage Land',
            onPress: () => router.push('/land/manage'),
          },
        ]);
        return;
      }

      Alert.alert(
        'Purchase Failed',
        error instanceof Error
          ? error.message
          : 'Could not complete purchase. Please try again.',
      );
    }
  };

  return (
    <View style={buyStyles.screenContainer}>
      <StatusBar style="light" />

      <BuyTopBar
        title={checkout.topBarTitle}
        onPressBack={() => router.back()}
        onPressSupport={() => checkout.setIsSupportModalVisible(true)}
      />

      <View style={buyStyles.sheetBody}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={buyStyles.keyboardWrap}
        >
          <ScrollView
            contentContainerStyle={buyStyles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <BuyHeroSection
              imageKey={checkout.asset.imageKey}
              badgeLabel={checkout.heroBadgeLabel}
              heroTitle={checkout.heroTitle}
              heroSubtitle={checkout.heroSubtitle}
              metrics={checkout.metrics}
            />

            <View style={buyStyles.contentBody}>
              {checkout.checkoutMethod === 'quantity' ? (
                <LivestockQuantitySection
                  assetName={checkout.asset.name}
                  quantity={checkout.quantity}
                  baseCostKobo={checkout.baseCostKobo}
                  onDecrement={checkout.decrementQuantity}
                  onIncrement={checkout.incrementQuantity}
                />
              ) : null}

              {checkout.checkoutMethod === 'amount' ? (
                <CropAmountSection
                  assetName={checkout.asset.name}
                  quantity={checkout.quantity}
                  baseCostKobo={checkout.baseCostKobo}
                  estimatedSellValueKobo={checkout.estimatedSellValueKobo}
                  requiredLandUnits={checkout.requiredLandUnits}
                  usedLandUnits={checkout.usedLandUnits}
                  totalLandUnits={checkout.totalLandUnits}
                  projectedUsedLandUnits={checkout.projectedUsedLandUnits}
                  freeLandUnits={checkout.freeLandUnits}
                  hasInsufficientLand={checkout.hasInsufficientLand}
                  onDecrement={checkout.decrementQuantity}
                  onIncrement={checkout.incrementQuantity}
                  onPressManageLand={() => router.push('/land/manage')}
                />
              ) : null}

              {checkout.checkoutMethod === 'subscription' ? (
                <LandSubscriptionSection
                  selectedMonths={checkout.selectedMonths}
                  onSelectMonths={checkout.setSelectedMonths}
                  planPerks={checkout.planPerks}
                  totalAmountKobo={checkout.grandTotalKobo}
                />
              ) : null}

              {checkout.checkoutMethod === 'plantation_lease' ? (
                <PlantationLeaseSection
                  assetName={checkout.asset.name}
                  treesPerUnit={checkout.asset.treesPerUnit ?? 5}
                  unitAreaSqm={checkout.asset.unitAreaSqm ?? 350}
                  unitCount={checkout.quantity}
                  selectedYears={checkout.selectedLeaseYears}
                  leaseOptions={PLANTATION_LEASE_OPTIONS}
                  onSelectYears={checkout.setSelectedLeaseYears}
                  onDecrementUnits={checkout.decrementQuantity}
                  onIncrementUnits={checkout.incrementQuantity}
                  leasePerks={checkout.plantationPerks}
                  baseLeaseCostKobo={checkout.baseCostKobo}
                />
              ) : null}

              {checkout.checkoutMethod !== 'subscription' ? (
                <>
                  <CostBreakdownCard
                    lines={checkout.breakdownLines}
                    grandTotalKobo={checkout.grandTotalKobo}
                    isExpanded={checkout.isBreakdownExpanded}
                    onToggleExpanded={checkout.toggleBreakdownExpanded}
                  />

                  <PossibleOutcomesCard
                    onPressInfo={() => checkout.setIsOutcomesModalVisible(true)}
                  />
                </>
              ) : null}

              <View
                style={[
                  buyStyles.walletRow,
                  checkout.hasInsufficientWallet
                    ? buyStyles.walletRowInsufficient
                    : null,
                ]}
              >
                <View style={buyStyles.walletLeft}>
                  <Wallet
                    color={
                      checkout.hasInsufficientWallet
                        ? colors.error
                        : colors.success
                    }
                    size={18}
                  />
                  <Text style={buyStyles.walletLabel}>
                    {checkout.hasInsufficientWallet
                      ? 'Insufficient Wallet Balance'
                      : 'Wallet Balance'}
                  </Text>
                </View>

                <Text
                  selectable
                  style={
                    checkout.hasInsufficientWallet
                      ? buyStyles.walletBalanceError
                      : buyStyles.walletBalanceValue
                  }
                >
                  {formatNaira(checkout.walletBalanceKobo).replace('.00', '')}
                </Text>
              </View>

              <Pressable
                onPress={checkout.toggleAcceptedTerms}
                style={buyStyles.termsRow}
              >
                <View
                  style={[
                    buyStyles.checkboxBox,
                    checkout.hasAcceptedTerms
                      ? buyStyles.checkboxBoxChecked
                      : null,
                  ]}
                >
                  {checkout.hasAcceptedTerms ? (
                    <Check
                      color={AGROCHORD_PALETTE.white}
                      size={14}
                      strokeWidth={3}
                    />
                  ) : null}
                </View>

                <View style={buyStyles.termsTextWrap}>
                  <Text style={buyStyles.termsText}>{checkout.termsText}</Text>
                  {checkout.checkoutMethod !== 'subscription' ? (
                    <Pressable
                      onPress={() => checkout.setIsOutcomesModalVisible(true)}
                    >
                      <Text style={buyStyles.learnMoreText}>Learn more</Text>
                    </Pressable>
                  ) : null}
                </View>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>

      <SafeAreaView edges={['bottom']} style={buyStyles.bottomSafeArea}>
        <Pressable
          onPress={handleConfirmPurchase}
          disabled={!checkout.canSubmitOrder}
          style={[
            buyStyles.ctaButton,
            !checkout.canSubmitOrder ? buyStyles.ctaButtonDisabled : null,
          ]}
        >
          <Text
            style={[
              buyStyles.ctaText,
              !checkout.canSubmitOrder ? buyStyles.ctaTextDisabled : null,
            ]}
          >
            {checkout.isSubmitting ? 'Processing...' : checkout.ctaLabel}
          </Text>
          <ArrowRight
            color={
              checkout.canSubmitOrder ? colors.textOnPrimary : colors.textMuted
            }
            size={18}
            strokeWidth={2.4}
          />
        </Pressable>
      </SafeAreaView>

      <Modal
        visible={checkout.isOutcomesModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => checkout.setIsOutcomesModalVisible(false)}
      >
        <View style={buyStyles.modalBackdrop}>
          <View style={buyStyles.modalCard}>
            <Text style={buyStyles.modalTitle}>
              Possible Outcomes & Insurance
            </Text>
            <Text style={buyStyles.modalBodyText}>
              Every livestock and crop cycle includes a mandatory 5% insurance
              premium. Full Success (75%) delivers full target yield at maturity,
              Partial Return (20%) covers adjusted harvest conditions, and Loss
              Event (5%) triggers insurance claims processing under Agrochord
              protection rules.
            </Text>
            <Pressable
              onPress={() => checkout.setIsOutcomesModalVisible(false)}
              style={buyStyles.modalButton}
            >
              <Text style={buyStyles.modalButtonText}>Got It</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal
        visible={checkout.isSupportModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => checkout.setIsSupportModalVisible(false)}
      >
        <View style={buyStyles.modalBackdrop}>
          <View style={buyStyles.modalCard}>
            <Text style={buyStyles.modalTitle}>Agrochord Investor Support</Text>
            <Text style={buyStyles.modalBodyText}>
              Need assistance choosing units, reserving Land Units (LU), or
              funding your NGN wallet? Support is available daily from 8:00 AM
              to 8:00 PM WAT at support@agrochord.com.
            </Text>
            <Pressable
              onPress={() => checkout.setIsSupportModalVisible(false)}
              style={buyStyles.modalButton}
            >
              <Text style={buyStyles.modalButtonText}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

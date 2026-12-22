import {
  AGROCHORD_PALETTE,
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { formatNaira, type OrderReceipt } from '@agrochord/types';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Calendar, Check, CreditCard, FileText } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';
import { ASSET_IMAGES } from '@/constants/asset-images';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { useOrderReceiptStore } from '@/stores/use-order-receipt-store';

const FALLBACK_RECEIPT: OrderReceipt = {
  orderId: '#AG20261130-001',
  assetId: 'cattle',
  assetName: 'Cattle',
  category: 'Livestock',
  imageKey: 'holding-cattle-herd',
  badgeLabel: '2 Units',
  totalPaidKobo: 34_560_000,
  dateTimeLabel: 'Nov 30, 2026 · 9:41 AM',
  paymentMethodLabel: 'Wallet Balance',
  headline: 'Order Successful!',
  confirmationMessage:
    'Your cattle investment has been processed successfully.',
};

function createSuccessScreenStyles(colors: AgrochordThemeColors) {
  return {
    screenContainer: {
      flex: 1,
      backgroundColor: colors.brandForest,
    },
    topSafeArea: {
      backgroundColor: colors.brandForest,
      paddingTop: AGROCHORD_SPACING.xs,
    },
    sheetBody: {
      flex: 1,
      backgroundColor: colors.background,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      overflow: 'hidden' as const,
      position: 'relative' as const,
    },
    scrollView: {
      flex: 1,
      zIndex: 2,
    },
    scrollContent: {
      flexGrow: 1,
      justifyContent: 'space-between' as const,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xl + 10,
      paddingBottom: 44,
      gap: AGROCHORD_SPACING.xl,
    },
    heroCenter: {
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.md,
    },
    emblemWrap: {
      width: 148,
      height: 148,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      position: 'relative' as const,
    },
    confettiCanvas: {
      position: 'absolute' as const,
      top: 0,
      left: 0,
    },
    outerHalo: {
      width: 108,
      height: 108,
      borderRadius: 54,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    innerCircle: {
      width: 78,
      height: 78,
      borderRadius: 39,
      backgroundColor: colors.brandForest,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    titleBlock: {
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
      paddingHorizontal: AGROCHORD_SPACING.md,
    },
    headline: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xxl + 2,
      lineHeight: 32,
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
    receiptCard: {
      width: '100%' as const,
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.xl,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.md,
    },
    receiptTopRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm + 2,
    },
    assetThumb: {
      width: 76,
      height: 58,
      borderRadius: AGROCHORD_RADII.md,
      backgroundColor: colors.surfaceSecondary,
    },
    receiptSummaryWrap: {
      flex: 1,
      gap: 4,
    },
    assetTitleRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    assetNameText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      flexShrink: 1,
    },
    badgePill: {
      backgroundColor: colors.surfaceSecondary,
      borderRadius: AGROCHORD_RADII.pill,
      paddingHorizontal: AGROCHORD_SPACING.sm,
      paddingVertical: 4,
    },
    badgeText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 15,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    totalPaidValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xl,
      lineHeight: 26,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
    },
    metaRowsList: {
      gap: AGROCHORD_SPACING.sm + 2,
    },
    metaRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    metaLeft: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs + 2,
      flexShrink: 0,
    },
    metaLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 18,
      color: colors.textSecondary,
    },
    metaValue: {
      flex: 1,
      flexShrink: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
      textAlign: 'right' as const,
    },
    actionsBlock: {
      gap: AGROCHORD_SPACING.sm + 2,
      paddingBottom: AGROCHORD_SPACING.xs,
    },
    secondaryButton: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.pill,
      borderWidth: 1.5,
      borderColor: colors.primary,
      paddingVertical: AGROCHORD_SPACING.sm + 4,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    secondaryButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.primary,
    },
    primaryButton: {
      backgroundColor: colors.primary,
      borderRadius: AGROCHORD_RADII.pill,
      paddingVertical: AGROCHORD_SPACING.sm + 4,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    primaryButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
    waveFooterWrap: {
      position: 'absolute' as const,
      left: 0,
      right: 0,
      bottom: 0,
      height: 64,
      zIndex: 1,
    },
  };
}

export default function OrderSuccessScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const successStyles = useThemedStyles(createSuccessScreenStyles);
  const storedReceipt = useOrderReceiptStore((state) => state.latestReceipt);
  const receipt = storedReceipt ?? FALLBACK_RECEIPT;

  const navigateResetToTab = (targetRoute: '/(tabs)/portfolio' | '/(tabs)') => {
    if (router.canDismiss()) {
      router.dismissAll();
    }
    router.replace(targetRoute);
  };

  return (
    <View style={successStyles.screenContainer}>
      <StatusBar style="light" />
      <SafeAreaView edges={['top']} style={successStyles.topSafeArea} />

      <View style={successStyles.sheetBody}>
        <View style={successStyles.waveFooterWrap} pointerEvents="none">
          <Svg
            width="100%"
            height="100%"
            viewBox="0 0 360 64"
            preserveAspectRatio="none"
          >
            <Path
              d="M0,36 C90,10 230,56 360,20 L360,64 L0,64 Z"
              fill={colors.surfaceSecondary}
            />
          </Svg>
        </View>

        <ScrollView
          style={successStyles.scrollView}
          contentContainerStyle={successStyles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={successStyles.heroCenter}>
            <View style={successStyles.emblemWrap}>
              <Svg
                width={148}
                height={148}
                viewBox="0 0 148 148"
                style={successStyles.confettiCanvas}
              >
                <Rect
                  x={28}
                  y={16}
                  width={10}
                  height={4}
                  rx={2}
                  transform="rotate(35 28 16)"
                  fill={AGROCHORD_PALETTE.forestGreen}
                />
                <Rect
                  x={72}
                  y={8}
                  width={9}
                  height={4}
                  rx={2}
                  transform="rotate(90 72 8)"
                  fill={AGROCHORD_PALETTE.warmGold}
                />
                <Rect
                  x={110}
                  y={18}
                  width={10}
                  height={4}
                  rx={2}
                  transform="rotate(-35 110 18)"
                  fill={AGROCHORD_PALETTE.forestGreen}
                />
                <Rect
                  x={12}
                  y={56}
                  width={10}
                  height={4}
                  rx={2}
                  transform="rotate(-12 12 56)"
                  fill={AGROCHORD_PALETTE.warmGold}
                />
                <Rect
                  x={124}
                  y={54}
                  width={10}
                  height={4}
                  rx={2}
                  transform="rotate(14 124 54)"
                  fill={AGROCHORD_PALETTE.warmGold}
                />
                <Rect
                  x={16}
                  y={96}
                  width={10}
                  height={4}
                  rx={2}
                  transform="rotate(-38 16 96)"
                  fill={AGROCHORD_PALETTE.forestGreen}
                />
                <Rect
                  x={122}
                  y={94}
                  width={10}
                  height={4}
                  rx={2}
                  transform="rotate(38 122 94)"
                  fill={AGROCHORD_PALETTE.forestGreen}
                />
              </Svg>

              <View style={successStyles.outerHalo}>
                <View style={successStyles.innerCircle}>
                  <Check
                    color={AGROCHORD_PALETTE.white}
                    size={38}
                    strokeWidth={3.2}
                  />
                </View>
              </View>
            </View>

            <View style={successStyles.titleBlock}>
              <Text style={successStyles.headline}>{receipt.headline}</Text>
              <Text style={successStyles.subtitle}>
                {receipt.confirmationMessage}
              </Text>
            </View>

            <View style={successStyles.receiptCard}>
              <View style={successStyles.receiptTopRow}>
                <Image
                  source={ASSET_IMAGES[receipt.imageKey]}
                  style={successStyles.assetThumb}
                  contentFit="cover"
                />
                <View style={successStyles.receiptSummaryWrap}>
                  <View style={successStyles.assetTitleRow}>
                    <Text style={successStyles.assetNameText} numberOfLines={1}>
                      {receipt.assetName.replace('Premium ', '')}
                    </Text>
                    <View style={successStyles.badgePill}>
                      <Text style={successStyles.badgeText}>
                        {receipt.badgeLabel}
                      </Text>
                    </View>
                  </View>
                  <Text selectable style={successStyles.totalPaidValue}>
                    {formatNaira(receipt.totalPaidKobo).replace('.00', '')}
                  </Text>
                </View>
              </View>

              <View style={successStyles.divider} />

              <View style={successStyles.metaRowsList}>
                <View style={successStyles.metaRow}>
                  <View style={successStyles.metaLeft}>
                    <FileText color={colors.success} size={16} />
                    <Text style={successStyles.metaLabel}>Order ID</Text>
                  </View>
                  <Text
                    selectable
                    numberOfLines={1}
                    ellipsizeMode="middle"
                    style={successStyles.metaValue}
                  >
                    {receipt.orderId}
                  </Text>
                </View>

                <View style={successStyles.metaRow}>
                  <View style={successStyles.metaLeft}>
                    <Calendar color={colors.success} size={16} />
                    <Text style={successStyles.metaLabel}>Date</Text>
                  </View>
                  <Text style={successStyles.metaValue}>
                    {receipt.dateTimeLabel}
                  </Text>
                </View>

                <View style={successStyles.metaRow}>
                  <View style={successStyles.metaLeft}>
                    <CreditCard color={colors.success} size={16} />
                    <Text style={successStyles.metaLabel}>Payment Method</Text>
                  </View>
                  <Text style={successStyles.metaValue}>
                    {receipt.paymentMethodLabel}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <SafeAreaView edges={['bottom']} style={successStyles.actionsBlock}>
            <Pressable
              onPress={() => navigateResetToTab('/(tabs)/portfolio')}
              style={successStyles.secondaryButton}
            >
              <Text style={successStyles.secondaryButtonText}>
                View Portfolio
              </Text>
            </Pressable>

            <Pressable
              onPress={() => navigateResetToTab('/(tabs)')}
              style={successStyles.primaryButton}
            >
              <Text style={successStyles.primaryButtonText}>Back to Home</Text>
            </Pressable>
          </SafeAreaView>
        </ScrollView>
      </View>
    </View>
  );
}

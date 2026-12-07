import {
  AGROCHORD_PALETTE,
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Copy,
  Landmark,
  LogOut,
  MapPin,
  Plus,
  ShieldCheck,
  Sprout,
  User,
  X,
} from 'lucide-react-native';
import { useState } from 'react';
import {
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
import { BankEmblem } from '@/components/wallet/bank-emblem';
import { WALLET_VIRTUAL_ACCOUNT } from '@/data/wallet-seed';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { useSettingsStore } from '@/stores/use-settings-store';
import { useShopStore } from '@/stores/use-shop-store';
import { useWalletStore } from '@/stores/use-wallet-store';

type BankOptionCode = 'access' | 'gtbank' | 'wema';

interface BankOptionItem {
  code: BankOptionCode;
  name: string;
  shortCode: string;
  accentColor: string;
}

const BANK_OPTIONS: readonly BankOptionItem[] = [
  { code: 'access', name: 'Access Bank', shortCode: 'ACC', accentColor: '#1E40AF' },
  { code: 'gtbank', name: 'GTBank', shortCode: 'GTB', accentColor: '#C2410C' },
  { code: 'wema', name: 'Wema Bank', shortCode: 'WEM', accentColor: '#6D28D9' },
];

function extractInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return 'AG';
  }
  const first = parts[0]?.[0] ?? 'A';
  const second = parts[1]?.[0] ?? parts[0]?.[1] ?? 'G';
  return `${first}${second}`.toUpperCase();
}

function createProfileStyles(
  colors: AgrochordThemeColors,
  mode: ResolvedTheme,
) {
  const isDark = mode === 'dark';

  return {
    screenContainer: {
      flex: 1,
      backgroundColor: colors.brandForest,
    },
    heroSafeArea: {
      backgroundColor: colors.brandForest,
    },
    topBar: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xs,
      paddingBottom: AGROCHORD_SPACING.xs,
    },
    backButton: {
      width: 38,
      height: 38,
      borderRadius: 19,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    topTitle: {
      flex: 1,
      textAlign: 'center' as const,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg + 1,
      lineHeight: 26,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: AGROCHORD_PALETTE.white,
    },
    topSpacer: {
      width: 38,
    },
    heroIdentityBlock: {
      alignItems: 'center' as const,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xs,
      paddingBottom: AGROCHORD_SPACING.lg + 4,
      gap: 6,
    },
    avatarWrap: {
      position: 'relative' as const,
      marginBottom: 4,
    },
    avatarCircle: {
      width: 82,
      height: 82,
      borderRadius: 41,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      borderWidth: 2,
      borderColor: 'rgba(255, 255, 255, 0.28)',
    },
    avatarInitials: {
      fontSize: 30,
      lineHeight: 36,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: AGROCHORD_PALETTE.forestGreen,
    },
    avatarCheckDot: {
      position: 'absolute' as const,
      right: 0,
      bottom: 0,
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: colors.success,
      borderWidth: 2,
      borderColor: colors.brandForest,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    profileName: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xl + 1,
      lineHeight: 28,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: AGROCHORD_PALETTE.white,
    },
    profileSubline: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 18,
      color: 'rgba(241, 245, 235, 0.8)',
    },
    heroBadgesRow: {
      flexDirection: 'row' as const,
      flexWrap: 'wrap' as const,
      justifyContent: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
      marginTop: AGROCHORD_SPACING.xxs,
    },
    kycPill: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 5,
      paddingHorizontal: AGROCHORD_SPACING.sm,
      paddingVertical: 5,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: 'rgba(255, 255, 255, 0.14)',
    },
    kycPillText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: AGROCHORD_PALETTE.white,
    },
    farmerPill: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 5,
      paddingHorizontal: AGROCHORD_SPACING.sm,
      paddingVertical: 5,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: AGROCHORD_PALETTE.warmGold,
    },
    farmerPillText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: AGROCHORD_PALETTE.deepGreen,
    },
    sheetBody: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollContent: {
      paddingBottom: AGROCHORD_SPACING.xxl,
    },
    heroScrollContainer: {
      backgroundColor: colors.brandForest,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xs,
      paddingBottom: AGROCHORD_SPACING.lg + 10,
      alignItems: 'center' as const,
      gap: 6,
    },
    cardsSheetContainer: {
      backgroundColor: colors.background,
      borderTopLeftRadius: AGROCHORD_RADII.xl + 4,
      borderTopRightRadius: AGROCHORD_RADII.xl + 4,
      marginTop: -AGROCHORD_SPACING.md,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.md + 4,
      gap: AGROCHORD_SPACING.sm + 2,
    },
    sessionBanner: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      backgroundColor: colors.successSoft,
      borderRadius: AGROCHORD_RADII.md,
      paddingHorizontal: AGROCHORD_SPACING.sm + 2,
      paddingVertical: AGROCHORD_SPACING.xs + 2,
      gap: AGROCHORD_SPACING.xs,
    },
    sessionBannerLeft: {
      flex: 1,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    sessionBannerText: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: colors.success,
    },
    navCard: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg + 2,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingVertical: AGROCHORD_SPACING.sm + 2,
      gap: AGROCHORD_SPACING.sm,
    },
    iconBadge: {
      width: 40,
      height: 40,
      borderRadius: AGROCHORD_RADII.md,
      backgroundColor: isDark ? colors.surfaceSecondary : colors.primarySoft,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    cardTextGroup: {
      flex: 1,
      gap: 2,
    },
    cardTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 21,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    cardSubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 18,
      color: colors.textSecondary,
    },
    statusPill: {
      paddingHorizontal: AGROCHORD_SPACING.xs + 2,
      paddingVertical: 3,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.surfaceSecondary,
    },
    statusPillSuccess: {
      backgroundColor: colors.successSoft,
    },
    statusPillWarning: {
      backgroundColor: colors.warningSoft,
    },
    statusPillText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textSecondary,
    },
    statusPillTextSuccess: {
      color: colors.success,
    },
    statusPillTextWarning: {
      color: colors.warning,
    },
    bankingCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg + 2,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.sm + 2,
    },
    bankingHeader: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs + 2,
    },
    bankingHeading: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    virtualBox: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      backgroundColor: isDark ? colors.surfaceSecondary : colors.surfaceElevated,
      borderRadius: AGROCHORD_RADII.md,
      paddingHorizontal: AGROCHORD_SPACING.sm + 2,
      paddingVertical: AGROCHORD_SPACING.sm,
      gap: AGROCHORD_SPACING.sm,
    },
    virtualTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 19,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    virtualSubline: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 18,
      color: colors.textSecondary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    copyButton: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 4,
      paddingHorizontal: AGROCHORD_SPACING.xs + 2,
      paddingVertical: 6,
      borderRadius: AGROCHORD_RADII.sm,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    copyLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.success,
    },
    subSectionLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 17,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textSecondary,
    },
    bankRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      paddingVertical: AGROCHORD_SPACING.xs,
      gap: AGROCHORD_SPACING.sm,
    },
    bankRowText: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
    },
    addBankButton: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: 6,
      paddingTop: AGROCHORD_SPACING.xxs,
      paddingBottom: 2,
    },
    addBankText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: isDark ? colors.primary : colors.textPrimary,
    },
    logoutCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg + 2,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      height: 52,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
      marginTop: AGROCHORD_SPACING.xxs,
    },
    logoutText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.error,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(9, 20, 14, 0.56)',
      justifyContent: 'flex-end' as const,
    },
    centerModalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(9, 20, 14, 0.56)',
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      padding: AGROCHORD_SPACING.lg,
    },
    modalSheet: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: AGROCHORD_RADII.xl,
      borderTopRightRadius: AGROCHORD_RADII.xl,
      borderTopWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.lg,
      paddingBottom: AGROCHORD_SPACING.xxl,
      gap: AGROCHORD_SPACING.md,
    },
    dialogCard: {
      width: '100%' as const,
      maxWidth: 360,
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
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg + 1,
      lineHeight: 26,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    modalBody: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 21,
      color: colors.textSecondary,
    },
    fieldGroup: {
      gap: 6,
    },
    fieldLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 19,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    textInput: {
      height: 48,
      borderRadius: AGROCHORD_RADII.md,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: isDark ? colors.surfaceSecondary : colors.background,
      paddingHorizontal: AGROCHORD_SPACING.sm + 2,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      color: colors.textPrimary,
    },
    bankChipRow: {
      flexDirection: 'row' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    bankChip: {
      flex: 1,
      height: 40,
      borderRadius: AGROCHORD_RADII.pill,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: isDark ? colors.surfaceSecondary : colors.background,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    bankChipActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    bankChipText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    bankChipTextActive: {
      color: colors.textOnPrimary,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
    },
    errorText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      color: colors.error,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
    },
    primaryButton: {
      height: 50,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    primaryButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
    modalActions: {
      flexDirection: 'row' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    cancelButton: {
      flex: 1,
      height: 46,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    cancelButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    dangerButton: {
      flex: 1,
      height: 46,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.error,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    dangerButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: '#FFFFFF',
    },
  };
}

export default function ProfileScreen() {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const styles = useThemedStyles(createProfileStyles);

  const userProfile = useSettingsStore((state) => state.userProfile);
  const accountVerificationStatus = useSettingsStore(
    (state) => state.accountVerificationStatus,
  );
  const farmerVerificationStatus = useSettingsStore(
    (state) => state.farmerVerificationStatus,
  );
  const deliveryAddress = useShopStore((state) => state.deliveryAddress);
  const setDeliveryAddress = useShopStore((state) => state.setDeliveryAddress);
  const bankAccounts = useWalletStore((state) => state.bankAccounts);
  const selectedBankAccountId = useWalletStore(
    (state) => state.selectedBankAccountId,
  );
  const selectBankAccount = useWalletStore((state) => state.selectBankAccount);
  const addBankAccount = useWalletStore((state) => state.addBankAccount);

  const [copiedVirtual, setCopiedVirtual] = useState(false);
  const [addressModalVisible, setAddressModalVisible] = useState(false);
  const [streetDraft, setStreetDraft] = useState(deliveryAddress.street);
  const [regionDraft, setRegionDraft] = useState(deliveryAddress.region);
  const [addressError, setAddressError] = useState('');

  const [addBankModalVisible, setAddBankModalVisible] = useState(false);
  const [selectedBankCode, setSelectedBankCode] =
    useState<BankOptionCode>('access');
  const [accountNumberDraft, setAccountNumberDraft] = useState('');
  const [bankError, setBankError] = useState('');

  const [logoutModalVisible, setLogoutModalVisible] = useState(false);
  const [loggedOutNotice, setLoggedOutNotice] = useState(false);

  const initials = extractInitials(userProfile.fullName);

  const verificationLabel =
    accountVerificationStatus === 'verified' &&
    farmerVerificationStatus === 'verified'
      ? 'Verified'
      : accountVerificationStatus === 'pending' ||
          farmerVerificationStatus === 'pending'
        ? 'In review'
        : 'Verify';

  const verificationTone =
    verificationLabel === 'Verified'
      ? 'success'
      : verificationLabel === 'In review'
        ? 'warning'
        : 'neutral';

  const handleCopyVirtualAccount = () => {
    setCopiedVirtual(true);
    setTimeout(() => setCopiedVirtual(false), 1800);
  };

  const handleOpenAddressModal = () => {
    setStreetDraft(deliveryAddress.street);
    setRegionDraft(deliveryAddress.region);
    setAddressError('');
    setAddressModalVisible(true);
  };

  const handleSaveAddress = () => {
    if (!streetDraft.trim() || !regionDraft.trim()) {
      setAddressError('Enter both street address and state/region.');
      return;
    }
    setDeliveryAddress({
      street: streetDraft.trim(),
      region: regionDraft.trim(),
    });
    setAddressModalVisible(false);
  };

  const handleAddBank = () => {
    const cleaned = accountNumberDraft.replace(/\D/g, '');
    if (cleaned.length !== 10) {
      setBankError('Enter a valid 10-digit Nigerian NUBAN account number.');
      return;
    }
    const matchedBank =
      BANK_OPTIONS.find((option) => option.code === selectedBankCode) ??
      BANK_OPTIONS[0]!;
    const masked = `${cleaned.slice(0, 3)}•••${cleaned.slice(-4)}`;
    addBankAccount({
      id: `bank-${selectedBankCode}-${Date.now()}`,
      bankName: matchedBank.name,
      maskedAccountNumber: masked,
      accountHolderName: userProfile.fullName.toUpperCase(),
      shortCode: matchedBank.shortCode,
      accentColor: matchedBank.accentColor,
    });
    setAccountNumberDraft('');
    setBankError('');
    setAddBankModalVisible(false);
  };

  return (
    <View style={styles.screenContainer}>
      <StatusBar style="light" />

      <SafeAreaView edges={['top']} style={styles.heroSafeArea}>
        <View style={styles.topBar}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Back"
            style={({ pressed }) => [
              styles.backButton,
              pressed ? { opacity: 0.72 } : null,
            ]}
          >
            <ChevronLeft
              color={AGROCHORD_PALETTE.white}
              size={24}
              strokeWidth={2.2}
            />
          </Pressable>
          <Text style={styles.topTitle}>Profile</Text>
          <View style={styles.topSpacer} />
        </View>
      </SafeAreaView>

      <View style={styles.sheetBody}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.heroScrollContainer}>
            <View style={styles.avatarWrap}>
              <View
                style={[
                  styles.avatarCircle,
                  { backgroundColor: userProfile.avatarTint },
                ]}
              >
                <Text style={styles.avatarInitials}>{initials}</Text>
              </View>
              <View style={styles.avatarCheckDot}>
                <Check color="#FFFFFF" size={13} strokeWidth={3} />
              </View>
            </View>

            <Text style={styles.profileName}>{userProfile.fullName}</Text>
            <Text style={styles.profileSubline}>
              {userProfile.memberId} · {userProfile.locationLabel}
            </Text>

            <View style={styles.heroBadgesRow}>
              <View style={styles.kycPill}>
                <ShieldCheck color={AGROCHORD_PALETTE.white} size={13} />
                <Text style={styles.kycPillText}>
                  {accountVerificationStatus === 'verified'
                    ? 'KYC Verified'
                    : accountVerificationStatus === 'pending'
                      ? 'KYC In Review'
                      : 'Investor Account'}
                </Text>
              </View>

              {farmerVerificationStatus !== 'unverified' ? (
                <View style={styles.farmerPill}>
                  <Sprout color={AGROCHORD_PALETTE.deepGreen} size={13} />
                  <Text style={styles.farmerPillText}>
                    {farmerVerificationStatus === 'verified'
                      ? 'Verified Farmer'
                      : 'Farmer In Review'}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>

          <View style={styles.cardsSheetContainer}>
          {loggedOutNotice ? (
            <View style={styles.sessionBanner}>
              <View style={styles.sessionBannerLeft}>
                <CircleCheck color={colors.success} size={18} strokeWidth={2.2} />
                <Text style={styles.sessionBannerText}>
                  Session reset requested. Authentication runs when connected to the API.
                </Text>
              </View>
              <Pressable
                onPress={() => setLoggedOutNotice(false)}
                hitSlop={8}
                accessibilityLabel="Dismiss notice"
              >
                <X color={colors.success} size={16} />
              </Pressable>
            </View>
          ) : null}

          <Pressable
            onPress={() => router.push('/settings/verification')}
            style={({ pressed }) => [
              styles.navCard,
              pressed ? { opacity: 0.82 } : null,
            ]}
          >
            <View style={styles.iconBadge}>
              <ShieldCheck
                color={isDark ? colors.primary : colors.textPrimary}
                size={20}
                strokeWidth={2}
              />
            </View>
            <View style={styles.cardTextGroup}>
              <Text style={styles.cardTitle}>Verification</Text>
              <Text style={styles.cardSubtitle}>
                Identity KYC & Farmer Status
              </Text>
            </View>
            <View
              style={[
                styles.statusPill,
                verificationTone === 'success'
                  ? styles.statusPillSuccess
                  : verificationTone === 'warning'
                    ? styles.statusPillWarning
                    : null,
              ]}
            >
              <Text
                style={[
                  styles.statusPillText,
                  verificationTone === 'success'
                    ? styles.statusPillTextSuccess
                    : verificationTone === 'warning'
                      ? styles.statusPillTextWarning
                      : null,
                ]}
              >
                {verificationLabel}
              </Text>
            </View>
            <ChevronRight color={colors.textSecondary} size={18} />
          </Pressable>

          <Pressable
            onPress={() => router.push('/profile/edit')}
            style={({ pressed }) => [
              styles.navCard,
              pressed ? { opacity: 0.82 } : null,
            ]}
          >
            <View style={styles.iconBadge}>
              <User
                color={isDark ? colors.primary : colors.textPrimary}
                size={20}
                strokeWidth={2}
              />
            </View>
            <View style={styles.cardTextGroup}>
              <Text style={styles.cardTitle}>Personal Information</Text>
              <Text numberOfLines={1} style={styles.cardSubtitle}>
                {userProfile.email}
              </Text>
            </View>
            <ChevronRight color={colors.textSecondary} size={18} />
          </Pressable>

          <Pressable
            onPress={handleOpenAddressModal}
            style={({ pressed }) => [
              styles.navCard,
              pressed ? { opacity: 0.82 } : null,
            ]}
          >
            <View style={styles.iconBadge}>
              <MapPin
                color={isDark ? colors.primary : colors.textPrimary}
                size={20}
                strokeWidth={2}
              />
            </View>
            <View style={styles.cardTextGroup}>
              <Text style={styles.cardTitle}>Delivery Address</Text>
              <Text numberOfLines={1} style={styles.cardSubtitle}>
                {deliveryAddress.street}
              </Text>
            </View>
            <ChevronRight color={colors.textSecondary} size={18} />
          </Pressable>

          <View style={styles.bankingCard}>
            <View style={styles.bankingHeader}>
              <Landmark
                color={isDark ? colors.primary : colors.textPrimary}
                size={19}
                strokeWidth={2}
              />
              <Text style={styles.bankingHeading}>Banking & Payouts</Text>
            </View>

            <View style={styles.virtualBox}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={styles.virtualTitle}>
                  Agrochord Virtual Account
                </Text>
                <Text style={styles.virtualSubline}>
                  {WALLET_VIRTUAL_ACCOUNT.bankName} ·{' '}
                  {WALLET_VIRTUAL_ACCOUNT.accountNumber}
                </Text>
              </View>
              <Pressable
                onPress={handleCopyVirtualAccount}
                style={styles.copyButton}
                accessibilityLabel="Copy virtual account number"
              >
                {copiedVirtual ? (
                  <>
                    <Check color={colors.success} size={14} strokeWidth={2.5} />
                    <Text style={styles.copyLabel}>Copied</Text>
                  </>
                ) : (
                  <Copy color={colors.textPrimary} size={16} strokeWidth={2} />
                )}
              </Pressable>
            </View>

            <Text style={styles.subSectionLabel}>
              Linked Withdrawal Accounts
            </Text>

            {bankAccounts.map((bankAccount, index) => {
              const isDefault = bankAccount.id === selectedBankAccountId;
              return (
                <View key={bankAccount.id}>
                  <Pressable
                    onPress={() => selectBankAccount(bankAccount.id)}
                    style={styles.bankRow}
                  >
                    <BankEmblem
                      accentColor={bankAccount.accentColor}
                      size={30}
                    />
                    <Text numberOfLines={1} style={styles.bankRowText}>
                      {bankAccount.bankName} · {bankAccount.maskedAccountNumber}
                    </Text>
                    {isDefault ? (
                      <View
                        style={[styles.statusPill, styles.statusPillSuccess]}
                      >
                        <Text
                          style={[
                            styles.statusPillText,
                            styles.statusPillTextSuccess,
                          ]}
                        >
                          Default
                        </Text>
                      </View>
                    ) : null}
                    <ChevronRight color={colors.textSecondary} size={16} />
                  </Pressable>
                  {index < bankAccounts.length - 1 ? (
                    <View style={styles.divider} />
                  ) : null}
                </View>
              );
            })}

            <View style={styles.divider} />

            <Pressable
              onPress={() => {
                setBankError('');
                setAccountNumberDraft('');
                setAddBankModalVisible(true);
              }}
              style={styles.addBankButton}
            >
              <Plus
                color={isDark ? colors.primary : colors.textPrimary}
                size={17}
                strokeWidth={2.3}
              />
              <Text style={styles.addBankText}>Add Bank Account</Text>
            </Pressable>
          </View>

          <Pressable
            onPress={() => setLogoutModalVisible(true)}
            accessibilityRole="button"
            accessibilityLabel="Log out"
            style={({ pressed }) => [
              styles.logoutCard,
              pressed ? { opacity: 0.78 } : null,
            ]}
          >
            <LogOut color={colors.error} size={19} strokeWidth={2} />
            <Text style={styles.logoutText}>Log out</Text>
          </Pressable>
          </View>
        </ScrollView>
      </View>

      <Modal
        visible={addressModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setAddressModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Delivery Address</Text>
              <Pressable
                onPress={() => setAddressModalVisible(false)}
                hitSlop={8}
              >
                <X color={colors.textSecondary} size={22} />
              </Pressable>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Street address</Text>
              <TextInput
                value={streetDraft}
                onChangeText={setStreetDraft}
                placeholder="12 Farm Road, Enugu"
                placeholderTextColor={colors.textMuted}
                style={styles.textInput}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>State / Region</Text>
              <TextInput
                value={regionDraft}
                onChangeText={setRegionDraft}
                placeholder="Enugu State, Nigeria"
                placeholderTextColor={colors.textMuted}
                style={styles.textInput}
              />
            </View>

            {addressError ? (
              <Text style={styles.errorText}>{addressError}</Text>
            ) : null}

            <Pressable onPress={handleSaveAddress} style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>Save Address</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal
        visible={addBankModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setAddBankModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Bank Account</Text>
              <Pressable
                onPress={() => setAddBankModalVisible(false)}
                hitSlop={8}
              >
                <X color={colors.textSecondary} size={22} />
              </Pressable>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Select bank</Text>
              <View style={styles.bankChipRow}>
                {BANK_OPTIONS.map((option) => {
                  const selected = option.code === selectedBankCode;
                  return (
                    <Pressable
                      key={option.code}
                      onPress={() => setSelectedBankCode(option.code)}
                      style={[
                        styles.bankChip,
                        selected ? styles.bankChipActive : null,
                      ]}
                    >
                      <Text
                        style={[
                          styles.bankChipText,
                          selected ? styles.bankChipTextActive : null,
                        ]}
                      >
                        {option.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>10-digit account number</Text>
              <TextInput
                value={accountNumberDraft}
                onChangeText={(text) =>
                  setAccountNumberDraft(text.replace(/\D/g, '').slice(0, 10))
                }
                keyboardType="number-pad"
                maxLength={10}
                placeholder="0123456789"
                placeholderTextColor={colors.textMuted}
                style={styles.textInput}
              />
            </View>

            {bankError ? (
              <Text style={styles.errorText}>{bankError}</Text>
            ) : null}

            <Pressable onPress={handleAddBank} style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>Save Bank Account</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal
        visible={logoutModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setLogoutModalVisible(false)}
      >
        <View style={styles.centerModalOverlay}>
          <View style={styles.dialogCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Log out of Agrochord?</Text>
              <Pressable
                onPress={() => setLogoutModalVisible(false)}
                hitSlop={8}
              >
                <X color={colors.textSecondary} size={20} />
              </Pressable>
            </View>
            <Text style={styles.modalBody}>
              You will need your password or biometric sign-in to access your farm holdings and wallet again.
            </Text>
            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setLogoutModalVisible(false)}
                style={styles.cancelButton}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setLogoutModalVisible(false);
                  setLoggedOutNotice(true);
                }}
                style={styles.dangerButton}
              >
                <Text style={styles.dangerButtonText}>Log out</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

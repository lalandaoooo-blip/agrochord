import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import {
  FarmerVerificationStatus,
  type FarmerVerificationStep,
} from '@agrochord/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Camera,
  Check,
  CircleCheck,
  Clock,
  ShieldCheck,
  Tractor,
  X,
} from 'lucide-react-native';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SettingsHeader } from '@/components/settings/settings-header';
import { SettingsHeroBadge } from '@/components/settings/settings-hero-badge';
import {
  FARMER_CROP_OPTIONS,
  FARMER_SAMPLE_PHOTOS,
} from '@/data/settings-data';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { agrochordApiClient } from '@/services/api-client';
import { useSettingsStore } from '@/stores/use-settings-store';

type VerificationTab = 'account' | 'farmer';
type IdentityDocType = 'NIN' | 'BVN';

const KYC_BENEFITS: readonly string[] = [
  'Access more investment options',
  'Higher withdrawal and top-up limits',
  'Increased account security',
];

const FARMER_STEP_TITLES: Record<FarmerVerificationStep, string> = {
  1: 'Your details',
  2: 'Farm location',
  3: 'Photos and documents',
  4: 'Review by our team',
};

const FARMER_STEPS: readonly FarmerVerificationStep[] = [1, 2, 3, 4];

function createVerificationStyles(
  colors: AgrochordThemeColors,
  mode: ResolvedTheme,
) {
  const isDark = mode === 'dark';

  return {
    screenContainer: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollContent: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xs,
      paddingBottom: AGROCHORD_SPACING.xxl,
      gap: AGROCHORD_SPACING.md,
    },
    segmentedTrack: {
      flexDirection: 'row' as const,
      backgroundColor: isDark ? colors.surface : colors.surfaceSecondary,
      borderRadius: AGROCHORD_RADII.pill,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 4,
      gap: 4,
    },
    segmentedPill: {
      flex: 1,
      height: 38,
      borderRadius: AGROCHORD_RADII.pill,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    segmentedPillActive: {
      backgroundColor: colors.primary,
    },
    segmentedText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textSecondary,
    },
    segmentedTextActive: {
      color: colors.textOnPrimary,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
    },
    statusBanner: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      backgroundColor: colors.warningSoft,
      borderRadius: AGROCHORD_RADII.lg,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingVertical: AGROCHORD_SPACING.sm + 2,
      gap: AGROCHORD_SPACING.sm,
    },
    statusBannerSuccess: {
      backgroundColor: colors.successSoft,
    },
    statusBannerTextGroup: {
      flex: 1,
      gap: 2,
    },
    statusBannerTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    statusBannerSubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 18,
      color: colors.textSecondary,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg + 2,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.sm + 2,
    },
    softBenefitCard: {
      backgroundColor: isDark ? colors.surface : colors.surfaceElevated,
      borderRadius: AGROCHORD_RADII.lg + 2,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: isDark ? colors.border : '#D2E1C6',
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.sm + 2,
    },
    benefitRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    benefitText: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 21,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: colors.textPrimary,
    },
    primaryButton: {
      height: 52,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    primaryButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
    secondaryButton: {
      height: 48,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      paddingHorizontal: AGROCHORD_SPACING.lg,
    },
    secondaryButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    footnote: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 19,
      color: colors.textSecondary,
      textAlign: 'center' as const,
      paddingHorizontal: AGROCHORD_SPACING.xs,
    },
    stepHeaderRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
    },
    stepBadgeText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.success,
    },
    stepTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg,
      lineHeight: 24,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    stepProgressRow: {
      flexDirection: 'row' as const,
      gap: 6,
    },
    stepProgressSegment: {
      flex: 1,
      height: 5,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.border,
    },
    stepProgressSegmentActive: {
      backgroundColor: colors.primary,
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
    chipWrap: {
      flexDirection: 'row' as const,
      flexWrap: 'wrap' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    chipPill: {
      paddingHorizontal: AGROCHORD_SPACING.sm + 2,
      paddingVertical: AGROCHORD_SPACING.xs,
      borderRadius: AGROCHORD_RADII.pill,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: isDark ? colors.surfaceSecondary : colors.background,
    },
    chipPillActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    chipText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: colors.textPrimary,
    },
    chipTextActive: {
      color: colors.textOnPrimary,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
    },
    photoTile: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      borderRadius: AGROCHORD_RADII.md,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: isDark ? colors.surfaceSecondary : colors.background,
      paddingHorizontal: AGROCHORD_SPACING.sm + 2,
      paddingVertical: AGROCHORD_SPACING.sm,
      gap: AGROCHORD_SPACING.sm,
    },
    photoTileAttached: {
      borderColor: colors.success,
      backgroundColor: colors.successSoft,
    },
    photoTileLeft: {
      flex: 1,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs + 2,
    },
    photoTileText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 19,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: colors.textPrimary,
    },
    photoTileStatus: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textSecondary,
    },
    summaryRow: {
      flexDirection: 'row' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.sm,
      paddingVertical: 4,
    },
    summaryLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 20,
      color: colors.textSecondary,
    },
    summaryValue: {
      flex: 1,
      textAlign: 'right' as const,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    stepButtonRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    stepNextFlex: {
      flex: 1,
    },
    errorText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 18,
      color: colors.error,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(9, 20, 14, 0.56)',
      justifyContent: 'flex-end' as const,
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
    modalSubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 21,
      color: colors.textSecondary,
    },
  };
}

export default function VerificationScreen() {
  const { colors, isDark } = useAppTheme();
  const styles = useThemedStyles(createVerificationStyles);

  const accountStatus = useSettingsStore(
    (state) => state.accountVerificationStatus,
  );
  const submitAccountVerification = useSettingsStore(
    (state) => state.submitAccountVerification,
  );
  const farmerDraft = useSettingsStore((state) => state.farmerVerificationDraft);
  const updateFarmerDraft = useSettingsStore(
    (state) => state.updateFarmerVerificationDraft,
  );
  const submitFarmerVerification = useSettingsStore(
    (state) => state.submitFarmerVerification,
  );
  const queryClient = useQueryClient();
  const farmerVerificationQuery = useQuery({
    queryKey: ['verification', 'farmer'],
    queryFn: () => agrochordApiClient.getMyFarmerVerification(),
  });
  const submitFarmerMutation = useMutation({
    mutationFn: () =>
      agrochordApiClient.submitFarmerApplication({
        fullName: farmerDraft.fullName.trim(),
        phoneNumber: farmerDraft.phoneNumber.trim(),
        idNumber: farmerDraft.idNumber.trim(),
        stateName: farmerDraft.stateName.trim(),
        townOrVillage: farmerDraft.townOrVillage.trim(),
        farmSize: farmerDraft.farmSize.trim(),
        selectedCrops: [...farmerDraft.selectedCrops],
        photoUrls: [...farmerDraft.farmPhotoIds],
      }),
    onSuccess: async () => {
      submitFarmerVerification();
      await queryClient.invalidateQueries({
        queryKey: ['verification', 'farmer'],
      });
    },
    onError: (err: unknown) => {
      setFarmerError(
        err instanceof Error
          ? err.message
          : 'Could not submit application. Please try again.',
      );
    },
  });

  const farmerStatus =
    farmerVerificationQuery.data?.status === FarmerVerificationStatus.VERIFIED
      ? 'verified'
      : farmerVerificationQuery.data?.status === FarmerVerificationStatus.PENDING
        ? 'pending'
        : farmerVerificationQuery.data?.status === FarmerVerificationStatus.REJECTED
          ? 'rejected'
          : 'unverified';
  const latestRejectionReason =
    farmerVerificationQuery.data?.latestApplication?.rejectionReason ?? null;

  const [activeTab, setActiveTab] = useState<VerificationTab>('account');
  const [kycModalVisible, setKycModalVisible] = useState(false);
  const [docType, setDocType] = useState<IdentityDocType>('NIN');
  const [docNumber, setDocNumber] = useState('');
  const [kycError, setKycError] = useState('');

  const [farmerStep, setFarmerStep] = useState<FarmerVerificationStep>(1);
  const [farmerError, setFarmerError] = useState('');

  const handleSubmitKyc = () => {
    const cleaned = docNumber.replace(/\D/g, '');
    if (cleaned.length !== 11) {
      setKycError(`Please enter a valid 11-digit ${docType} number.`);
      return;
    }
    setKycError('');
    submitAccountVerification();
    setKycModalVisible(false);
  };

  const handleToggleCrop = (cropName: string) => {
    const exists = farmerDraft.selectedCrops.includes(cropName);
    const updatedCrops = exists
      ? farmerDraft.selectedCrops.filter((entry) => entry !== cropName)
      : [...farmerDraft.selectedCrops, cropName];
    updateFarmerDraft({ selectedCrops: updatedCrops });
  };

  const handleTogglePhoto = (photoId: string) => {
    const exists = farmerDraft.farmPhotoIds.includes(photoId);
    const updatedPhotos = exists
      ? farmerDraft.farmPhotoIds.filter((entry) => entry !== photoId)
      : [...farmerDraft.farmPhotoIds, photoId];
    updateFarmerDraft({ farmPhotoIds: updatedPhotos });
  };

  const handleFarmerNext = () => {
    setFarmerError('');
    if (farmerStep === 1) {
      if (
        !farmerDraft.fullName.trim() ||
        !farmerDraft.phoneNumber.trim() ||
        !farmerDraft.idNumber.trim()
      ) {
        setFarmerError('Please enter your full name, phone number, and ID number.');
        return;
      }
      setFarmerStep(2);
      return;
    }

    if (farmerStep === 2) {
      if (
        !farmerDraft.stateName.trim() ||
        !farmerDraft.townOrVillage.trim() ||
        !farmerDraft.farmSize.trim()
      ) {
        setFarmerError('Please fill in your state, town or village, and farm size.');
        return;
      }
      setFarmerStep(3);
      return;
    }

    if (farmerStep === 3) {
      if (farmerDraft.selectedCrops.length === 0) {
        setFarmerError('Select at least one crop or livestock product.');
        return;
      }
      if (farmerDraft.farmPhotoIds.length === 0) {
        setFarmerError('Attach at least one farm or document photo.');
        return;
      }
      setFarmerStep(4);
      return;
    }

    submitFarmerMutation.mutate();
  };

  const handleFarmerBackStep = () => {
    setFarmerError('');
    if (farmerStep === 4) {
      setFarmerStep(3);
    } else if (farmerStep === 3) {
      setFarmerStep(2);
    } else if (farmerStep === 2) {
      setFarmerStep(1);
    }
  };

  return (
    <View style={styles.screenContainer}>
      <SettingsHeader title="Verification" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.segmentedTrack}>
          <Pressable
            onPress={() => setActiveTab('account')}
            accessibilityRole="button"
            accessibilityState={{ selected: activeTab === 'account' }}
            style={[
              styles.segmentedPill,
              activeTab === 'account' ? styles.segmentedPillActive : null,
            ]}
          >
            <Text
              style={[
                styles.segmentedText,
                activeTab === 'account' ? styles.segmentedTextActive : null,
              ]}
            >
              Account KYC
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setActiveTab('farmer')}
            accessibilityRole="button"
            accessibilityState={{ selected: activeTab === 'farmer' }}
            style={[
              styles.segmentedPill,
              activeTab === 'farmer' ? styles.segmentedPillActive : null,
            ]}
          >
            <Text
              style={[
                styles.segmentedText,
                activeTab === 'farmer' ? styles.segmentedTextActive : null,
              ]}
            >
              Verified Farmer
            </Text>
          </Pressable>
        </View>

        {activeTab === 'account' ? (
          <>
            <SettingsHeroBadge
              icon={
                <ShieldCheck
                  color={isDark ? colors.primary : colors.textPrimary}
                  size={30}
                  strokeWidth={2}
                />
              }
              title="Account Verification"
              subtitle="Verify your account to unlock more features and higher limits."
            />

            {accountStatus !== 'unverified' ? (
              <View
                style={[
                  styles.statusBanner,
                  accountStatus === 'verified' ? styles.statusBannerSuccess : null,
                ]}
              >
                {accountStatus === 'verified' ? (
                  <CircleCheck color={colors.success} size={20} strokeWidth={2.2} />
                ) : (
                  <Clock color={colors.warning} size={20} strokeWidth={2.2} />
                )}
                <View style={styles.statusBannerTextGroup}>
                  <Text style={styles.statusBannerTitle}>
                    {accountStatus === 'verified'
                      ? 'Identity Verified'
                      : 'Submitted for Review'}
                  </Text>
                  <Text style={styles.statusBannerSubtitle}>
                    {accountStatus === 'verified'
                      ? 'Your wallet limits and security checks are active.'
                      : 'Our compliance team reviews submissions within 1–2 business days.'}
                  </Text>
                </View>
              </View>
            ) : null}

            <View style={styles.softBenefitCard}>
              {KYC_BENEFITS.map((benefitLabel) => (
                <View key={benefitLabel} style={styles.benefitRow}>
                  <CircleCheck color={colors.success} size={18} strokeWidth={2.2} />
                  <Text style={styles.benefitText}>{benefitLabel}</Text>
                </View>
              ))}
            </View>

            {accountStatus === 'unverified' ? (
              <>
                <Pressable
                  onPress={() => setKycModalVisible(true)}
                  accessibilityRole="button"
                  accessibilityLabel="Verify Account"
                  style={({ pressed }) => [
                    styles.primaryButton,
                    pressed ? { opacity: 0.88 } : null,
                  ]}
                >
                  <Text style={styles.primaryButtonText}>Verify Account</Text>
                </Pressable>
                <Text style={styles.footnote}>
                  Verification is quick and secure.
                </Text>
              </>
            ) : null}
          </>
        ) : (
          <>
            <SettingsHeroBadge
              icon={
                <Tractor
                  color={isDark ? colors.primary : colors.textPrimary}
                  size={30}
                  strokeWidth={1.9}
                />
              }
              title="Become a verified farmer"
              subtitle="Sell your products on Agrochord and earn a Verified Farmer badge."
            />

            {farmerStatus !== 'unverified' && farmerStatus !== 'rejected' ? (
              <View
                style={[
                  styles.statusBanner,
                  farmerStatus === 'verified' ? styles.statusBannerSuccess : null,
                ]}
              >
                {farmerStatus === 'verified' ? (
                  <CircleCheck color={colors.success} size={20} strokeWidth={2.2} />
                ) : (
                  <Clock color={colors.warning} size={20} strokeWidth={2.2} />
                )}
                <View style={styles.statusBannerTextGroup}>
                  <Text style={styles.statusBannerTitle}>
                    {farmerStatus === 'verified'
                      ? 'Verified Farmer Active'
                      : 'Application Under Review'}
                  </Text>
                  <Text style={styles.statusBannerSubtitle}>
                    {farmerStatus === 'verified'
                      ? 'You can list farm products in the Shop and answer questions.'
                      : 'Review by our team usually takes a few days.'}
                  </Text>
                </View>
              </View>
            ) : (
              <View style={styles.card}>
                {farmerStatus === 'rejected' && latestRejectionReason ? (
                  <View style={styles.statusBanner}>
                    <View style={styles.statusBannerTextGroup}>
                      <Text style={styles.statusBannerTitle}>
                        Application Rejected
                      </Text>
                      <Text style={styles.statusBannerSubtitle}>
                        {latestRejectionReason}
                      </Text>
                    </View>
                  </View>
                ) : null}
                <View style={styles.stepHeaderRow}>
                  <Text style={styles.stepTitle}>
                    {FARMER_STEP_TITLES[farmerStep]}
                  </Text>
                  <Text style={styles.stepBadgeText}>
                    Step {farmerStep} of 4
                  </Text>
                </View>

                <View style={styles.stepProgressRow}>
                  {FARMER_STEPS.map((stepNumber) => (
                    <View
                      key={stepNumber}
                      style={[
                        styles.stepProgressSegment,
                        stepNumber <= farmerStep
                          ? styles.stepProgressSegmentActive
                          : null,
                      ]}
                    />
                  ))}
                </View>

                {farmerStep === 1 ? (
                  <>
                    <View style={styles.fieldGroup}>
                      <Text style={styles.fieldLabel}>Full name</Text>
                      <TextInput
                        value={farmerDraft.fullName}
                        onChangeText={(value) =>
                          updateFarmerDraft({ fullName: value })
                        }
                        placeholder="Your full legal name"
                        placeholderTextColor={colors.textMuted}
                        style={styles.textInput}
                      />
                    </View>
                    <View style={styles.fieldGroup}>
                      <Text style={styles.fieldLabel}>Phone number</Text>
                      <TextInput
                        value={farmerDraft.phoneNumber}
                        onChangeText={(value) =>
                          updateFarmerDraft({ phoneNumber: value })
                        }
                        keyboardType="phone-pad"
                        placeholder="+234 800 000 0000"
                        placeholderTextColor={colors.textMuted}
                        style={styles.textInput}
                      />
                    </View>
                    <View style={styles.fieldGroup}>
                      <Text style={styles.fieldLabel}>National ID / NIN</Text>
                      <TextInput
                        value={farmerDraft.idNumber}
                        onChangeText={(value) =>
                          updateFarmerDraft({ idNumber: value })
                        }
                        keyboardType="number-pad"
                        maxLength={11}
                        placeholder="11-digit NIN"
                        placeholderTextColor={colors.textMuted}
                        style={styles.textInput}
                      />
                    </View>
                  </>
                ) : null}

                {farmerStep === 2 ? (
                  <>
                    <View style={styles.fieldGroup}>
                      <Text style={styles.fieldLabel}>State</Text>
                      <TextInput
                        value={farmerDraft.stateName}
                        onChangeText={(value) =>
                          updateFarmerDraft({ stateName: value })
                        }
                        placeholder="e.g. Enugu"
                        placeholderTextColor={colors.textMuted}
                        style={styles.textInput}
                      />
                    </View>
                    <View style={styles.fieldGroup}>
                      <Text style={styles.fieldLabel}>Town or village</Text>
                      <TextInput
                        value={farmerDraft.townOrVillage}
                        onChangeText={(value) =>
                          updateFarmerDraft({ townOrVillage: value })
                        }
                        placeholder="Where is your farm?"
                        placeholderTextColor={colors.textMuted}
                        style={styles.textInput}
                      />
                    </View>
                    <View style={styles.fieldGroup}>
                      <Text style={styles.fieldLabel}>Farm size</Text>
                      <TextInput
                        value={farmerDraft.farmSize}
                        onChangeText={(value) =>
                          updateFarmerDraft({ farmSize: value })
                        }
                        placeholder="e.g. 2 hectares"
                        placeholderTextColor={colors.textMuted}
                        style={styles.textInput}
                      />
                    </View>
                  </>
                ) : null}

                {farmerStep === 3 ? (
                  <>
                    <View style={styles.fieldGroup}>
                      <Text style={styles.fieldLabel}>What do you grow or raise?</Text>
                      <View style={styles.chipWrap}>
                        {FARMER_CROP_OPTIONS.map((cropOption) => {
                          const isSelected =
                            farmerDraft.selectedCrops.includes(cropOption);
                          return (
                            <Pressable
                              key={cropOption}
                              onPress={() => handleToggleCrop(cropOption)}
                              style={[
                                styles.chipPill,
                                isSelected ? styles.chipPillActive : null,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.chipText,
                                  isSelected ? styles.chipTextActive : null,
                                ]}
                              >
                                {cropOption}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    </View>

                    <View style={styles.fieldGroup}>
                      <Text style={styles.fieldLabel}>
                        Farm photos & verification documents
                      </Text>
                      {FARMER_SAMPLE_PHOTOS.map((photoItem) => {
                        const attached = farmerDraft.farmPhotoIds.includes(
                          photoItem.id,
                        );
                        return (
                          <Pressable
                            key={photoItem.id}
                            onPress={() => handleTogglePhoto(photoItem.id)}
                            style={[
                              styles.photoTile,
                              attached ? styles.photoTileAttached : null,
                            ]}
                          >
                            <View style={styles.photoTileLeft}>
                              {attached ? (
                                <Check
                                  color={colors.success}
                                  size={18}
                                  strokeWidth={2.4}
                                />
                              ) : (
                                <Camera
                                  color={colors.textSecondary}
                                  size={18}
                                  strokeWidth={2}
                                />
                              )}
                              <Text style={styles.photoTileText}>
                                {photoItem.label}
                              </Text>
                            </View>
                            <Text style={styles.photoTileStatus}>
                              {attached ? 'Attached' : 'Tap to add'}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </>
                ) : null}

                {farmerStep === 4 ? (
                  <>
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>Applicant</Text>
                      <Text style={styles.summaryValue}>
                        {farmerDraft.fullName}
                      </Text>
                    </View>
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>Phone</Text>
                      <Text style={styles.summaryValue}>
                        {farmerDraft.phoneNumber}
                      </Text>
                    </View>
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>Farm location</Text>
                      <Text style={styles.summaryValue}>
                        {farmerDraft.townOrVillage}, {farmerDraft.stateName}
                      </Text>
                    </View>
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>Farm size</Text>
                      <Text style={styles.summaryValue}>
                        {farmerDraft.farmSize}
                      </Text>
                    </View>
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>Products</Text>
                      <Text style={styles.summaryValue}>
                        {farmerDraft.selectedCrops.join(', ')}
                      </Text>
                    </View>
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>Attachments</Text>
                      <Text style={styles.summaryValue}>
                        {farmerDraft.farmPhotoIds.length} document(s) ready
                      </Text>
                    </View>
                  </>
                ) : null}

                {farmerError ? (
                  <Text style={styles.errorText}>{farmerError}</Text>
                ) : null}

                <View style={styles.stepButtonRow}>
                  {farmerStep > 1 ? (
                    <Pressable
                      onPress={handleFarmerBackStep}
                      style={styles.secondaryButton}
                    >
                      <Text style={styles.secondaryButtonText}>Back</Text>
                    </Pressable>
                  ) : null}
                  <Pressable
                    onPress={handleFarmerNext}
                    style={[styles.primaryButton, styles.stepNextFlex]}
                  >
                    <Text style={styles.primaryButtonText}>
                      {farmerStep === 4 ? 'Submit for Review' : 'Continue'}
                    </Text>
                  </Pressable>
                </View>
              </View>
            )}

            <Text style={styles.footnote}>
              After approval you can list your products for sale, answer questions in the community and get a Verified Farmer badge.
            </Text>
          </>
        )}
      </ScrollView>

      <Modal
        visible={kycModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setKycModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Submit Identity KYC</Text>
              <Pressable
                onPress={() => setKycModalVisible(false)}
                hitSlop={8}
                accessibilityLabel="Close KYC dialog"
              >
                <X color={colors.textSecondary} size={22} />
              </Pressable>
            </View>
            <Text style={styles.modalSubtitle}>
              Select an official Nigerian identity number to verify your investor account.
            </Text>

            <View style={styles.segmentedTrack}>
              {(['NIN', 'BVN'] as const).map((typeOption) => {
                const selected = docType === typeOption;
                return (
                  <Pressable
                    key={typeOption}
                    onPress={() => {
                      setDocType(typeOption);
                      setKycError('');
                    }}
                    style={[
                      styles.segmentedPill,
                      selected ? styles.segmentedPillActive : null,
                    ]}
                  >
                    <Text
                      style={[
                        styles.segmentedText,
                        selected ? styles.segmentedTextActive : null,
                      ]}
                    >
                      {typeOption}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>11-digit {docType}</Text>
              <TextInput
                value={docNumber}
                onChangeText={setDocNumber}
                keyboardType="number-pad"
                maxLength={11}
                placeholder={`Enter 11-digit ${docType}`}
                placeholderTextColor={colors.textMuted}
                style={styles.textInput}
              />
            </View>

            {kycError ? <Text style={styles.errorText}>{kycError}</Text> : null}

            <Pressable
              onPress={handleSubmitKyc}
              style={styles.primaryButton}
            >
              <Text style={styles.primaryButtonText}>Submit Verification</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

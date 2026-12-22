import {
  AGROCHORD_PALETTE,
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { formatNaira, type ProcessingProductOption } from '@agrochord/types';
import { useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemedStyles } from '@/hooks/use-app-theme';
import { useHoldingDetail } from '@/hooks/use-holding-detail';
import { invalidateAgrochordQueries } from '@/hooks/use-live-queries';
import { agrochordApiClient } from '@/services/api-client';
import { useWalletStore } from '@/stores/use-wallet-store';

function createProcessStyles(colors: AgrochordThemeColors) {
  return {
    screenContainer: {
      flex: 1,
      backgroundColor: colors.brandForest,
    },
    topSafeArea: {
      backgroundColor: colors.brandForest,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingBottom: AGROCHORD_SPACING.sm + 2,
    },
    topBarRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
      paddingTop: AGROCHORD_SPACING.xs,
    },
    backButton: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    topTitles: {
      flex: 1,
      gap: 1,
    },
    topTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: AGROCHORD_PALETTE.white,
    },
    topSubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      color: AGROCHORD_PALETTE.sageBackground,
    },
    sheetBody: {
      flex: 1,
      backgroundColor: colors.background,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      overflow: 'hidden' as const,
    },
    scrollContent: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.md,
      paddingBottom: AGROCHORD_SPACING.xl,
      gap: AGROCHORD_SPACING.md,
    },
    sectionTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    optionsList: {
      gap: AGROCHORD_SPACING.xs + 2,
    },
    optionCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderWidth: 1.5,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    optionCardSelected: {
      borderColor: colors.brandForest,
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
      borderColor: colors.brandForest,
    },
    radioInner: {
      width: 11,
      height: 11,
      borderRadius: 6,
      backgroundColor: colors.brandForest,
    },
    optionCopy: {
      flex: 1,
      gap: 2,
    },
    optionTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    optionSubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      color: colors.textSecondary,
    },
    feePill: {
      backgroundColor: colors.surfaceSecondary,
      borderRadius: AGROCHORD_RADII.pill,
      paddingHorizontal: AGROCHORD_SPACING.sm,
      paddingVertical: 4,
    },
    feePillSelected: {
      backgroundColor: colors.brandForest,
    },
    feePillText: {
      fontSize: 11,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    feePillTextSelected: {
      color: AGROCHORD_PALETTE.white,
    },
    stepsCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.sm + 2,
    },
    stepRow: {
      flexDirection: 'row' as const,
      alignItems: 'flex-start' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    stepDotActive: {
      width: 18,
      height: 18,
      borderRadius: 9,
      backgroundColor: colors.accent,
      marginTop: 2,
    },
    stepDotPending: {
      width: 18,
      height: 18,
      borderRadius: 9,
      borderWidth: 2,
      borderColor: colors.border,
      marginTop: 2,
    },
    stepCopy: {
      flex: 1,
      gap: 2,
    },
    stepTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    stepSubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      color: colors.textSecondary,
    },
    bottomSafeArea: {
      backgroundColor: colors.background,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xs,
      paddingBottom: AGROCHORD_SPACING.md,
    },
    ctaButton: {
      backgroundColor: colors.primary,
      borderRadius: AGROCHORD_RADII.pill,
      paddingVertical: AGROCHORD_SPACING.sm + 5,
      alignItems: 'center' as const,
    },
    ctaText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
  };
}

export default function ProcessHoldingScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const processStyles = useThemedStyles(createProcessStyles);
  const { holding, rawHolding } = useHoldingDetail(
    typeof id === 'string' ? id : undefined,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const options = useMemo<readonly ProcessingProductOption[]>(() => {
    const serverOptions = rawHolding?.availableProcessingOptions ?? [];
    return serverOptions.map((option) => ({
      id: option.id,
      name: option.title,
      subtitle: option.description,
      flatFeeKobo: option.feeKobo,
      turnaroundLabel: `${option.estimatedDays} days`,
    }));
  }, [rawHolding]);

  const [selectedOptionId, setSelectedOptionId] = useState<string>('');

  useEffect(() => {
    if (
      options.length > 0 &&
      !options.some((option) => option.id === selectedOptionId)
    ) {
      setSelectedOptionId(options[0]!.id);
    }
  }, [options, selectedOptionId]);

  const selectedOption =
    options.find((option) => option.id === selectedOptionId) ?? options[0];

  const handleStartProcessing = async () => {
    if (!rawHolding || !selectedOption || isSubmitting) {
      return;
    }
    setIsSubmitting(true);
    try {
      const idempotencyKey = `mob_prc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const result = await agrochordApiClient.processHolding(rawHolding.id, {
        optionId: selectedOption.id,
        idempotencyKey,
      });
      useWalletStore
        .getState()
        .setBalanceFromServer(result.walletAvailableBalanceKobo);
      await invalidateAgrochordQueries(queryClient);
      router.replace({
        pathname: '/process/status/[id]',
        params: {
          id: rawHolding.id,
          product: selectedOption.name,
        },
      });
    } catch (error) {
      Alert.alert(
        'Processing Failed',
        error instanceof Error
          ? error.message
          : 'Could not start processing for this holding.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={processStyles.screenContainer}>
      <StatusBar style="light" />
      <SafeAreaView edges={['top']} style={processStyles.topSafeArea}>
        <View style={processStyles.topBarRow}>
          <Pressable
            onPress={() => router.back()}
            style={processStyles.backButton}
          >
            <ArrowLeft color={AGROCHORD_PALETTE.white} size={20} />
          </Pressable>
          <View style={processStyles.topTitles}>
            <Text style={processStyles.topTitle}>Process {holding.title}</Text>
            <Text style={processStyles.topSubtitle}>{holding.subtitle}</Text>
          </View>
        </View>
      </SafeAreaView>

      <View style={processStyles.sheetBody}>
        <ScrollView
          contentContainerStyle={processStyles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={processStyles.sectionTitle}>
            What do you want to make?
          </Text>

          <View style={processStyles.optionsList}>
            {options.length === 0 ? (
              <Text style={processStyles.stepSubtitle}>
                No processing options available for this holding yet.
              </Text>
            ) : (
              options.map((option) => {
                const isSelected = selectedOption?.id === option.id;
                return (
                  <Pressable
                    key={option.id}
                    onPress={() => setSelectedOptionId(option.id)}
                    style={[
                      processStyles.optionCard,
                      isSelected ? processStyles.optionCardSelected : null,
                    ]}
                  >
                    <View
                      style={[
                        processStyles.radioOuter,
                        isSelected ? processStyles.radioOuterSelected : null,
                      ]}
                    >
                      {isSelected ? (
                        <View style={processStyles.radioInner} />
                      ) : null}
                    </View>

                    <View style={processStyles.optionCopy}>
                      <Text style={processStyles.optionTitle}>{option.name}</Text>
                      <Text style={processStyles.optionSubtitle}>
                        {option.subtitle}
                      </Text>
                    </View>

                    <View
                      style={[
                        processStyles.feePill,
                        isSelected ? processStyles.feePillSelected : null,
                      ]}
                    >
                      <Text
                        style={[
                          processStyles.feePillText,
                          isSelected ? processStyles.feePillTextSelected : null,
                        ]}
                      >
                        {formatNaira(option.flatFeeKobo).replace('.00', '')}
                      </Text>
                    </View>
                  </Pressable>
                );
              })
            )}
          </View>

          <Text style={processStyles.sectionTitle}>How it works</Text>

          <View style={processStyles.stepsCard}>
            <View style={processStyles.stepRow}>
              <View style={processStyles.stepDotActive} />
              <View style={processStyles.stepCopy}>
                <Text style={processStyles.stepTitle}>We process it for you</Text>
                <Text style={processStyles.stepSubtitle}>
                  Your harvest goes directly to our processing team
                </Text>
              </View>
            </View>

            <View style={processStyles.stepRow}>
              <View style={processStyles.stepDotPending} />
              <View style={processStyles.stepCopy}>
                <Text style={processStyles.stepTitle}>We keep you updated</Text>
                <Text style={processStyles.stepSubtitle}>
                  Follow every step here
                  {selectedOption
                    ? `, takes ${selectedOption.turnaroundLabel}`
                    : ''}
                </Text>
              </View>
            </View>

            <View style={processStyles.stepRow}>
              <View style={processStyles.stepDotPending} />
              <View style={processStyles.stepCopy}>
                <Text style={processStyles.stepTitle}>
                  Sell it or have it delivered
                </Text>
                <Text style={processStyles.stepSubtitle}>
                  Processed goods sell at a premium
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>

        <SafeAreaView edges={['bottom']} style={processStyles.bottomSafeArea}>
          <Pressable
            disabled={!selectedOption || isSubmitting}
            onPress={handleStartProcessing}
            style={processStyles.ctaButton}
          >
            <Text style={processStyles.ctaText}>
              {isSubmitting ? 'Starting processing...' : 'Start processing'}
            </Text>
          </Pressable>
        </SafeAreaView>
      </View>
    </View>
  );
}

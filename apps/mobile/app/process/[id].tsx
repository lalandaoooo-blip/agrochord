import {
  AGROCHORD_PALETTE,
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { formatNaira, type ProcessingProductOption } from '@agrochord/types';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MOCK_PORTFOLIO_HOLDINGS } from '@/data/mock-portfolio';
import { useThemedStyles } from '@/hooks/use-app-theme';

function getProcessingOptions(holdingId: string): readonly ProcessingProductOption[] {
  if (holdingId.includes('layer') || holdingId.includes('egg')) {
    return [
      {
        id: 'egg-powder',
        name: 'Egg powder',
        subtitle: 'Dehydrated commercial bakery grade',
        flatFeeKobo: 850_000,
        turnaroundLabel: '7 to 10 days',
      },
      {
        id: 'pickled-eggs',
        name: 'Pickled eggs',
        subtitle: 'Brined and jarred for retail shelf life',
        flatFeeKobo: 650_000,
        turnaroundLabel: '7 to 14 days',
      },
    ];
  }

  if (holdingId.includes('maize')) {
    return [
      {
        id: 'maize-flour',
        name: 'Maize flour',
        subtitle: 'Milled and packed for you',
        flatFeeKobo: 950_000,
        turnaroundLabel: '7 to 14 days',
      },
      {
        id: 'maize-grits',
        name: 'Maize grits',
        subtitle: 'Cleaned and cut for cooking',
        flatFeeKobo: 800_000,
        turnaroundLabel: '7 to 12 days',
      },
      {
        id: 'animal-feed',
        name: 'Animal feed',
        subtitle: 'Ground and bagged',
        flatFeeKobo: 700_000,
        turnaroundLabel: '5 to 10 days',
      },
    ];
  }

  return [
    {
      id: 'packaged-cut',
      name: 'Cleaned & packaged harvest',
      subtitle: 'Processed and cold-packed for premium resale',
      flatFeeKobo: 1_200_000,
      turnaroundLabel: '7 to 14 days',
    },
    {
      id: 'bulk-dried',
      name: 'Dried & graded batch',
      subtitle: 'Moisture-controlled and bagged for B2B buyers',
      flatFeeKobo: 950_000,
      turnaroundLabel: '7 to 14 days',
    },
  ];
}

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
  const { id } = useLocalSearchParams<{ id?: string }>();
  const processStyles = useThemedStyles(createProcessStyles);

  const holding = useMemo(
    () =>
      MOCK_PORTFOLIO_HOLDINGS.find((entry) => entry.id === id) ??
      MOCK_PORTFOLIO_HOLDINGS[0]!,
    [id],
  );
  const options = useMemo(
    () => getProcessingOptions(holding.id),
    [holding.id],
  );
  const [selectedOptionId, setSelectedOptionId] = useState<string>(
    options[0]?.id ?? 'maize-flour',
  );

  const selectedOption =
    options.find((option) => option.id === selectedOptionId) ?? options[0]!;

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
            {options.map((option) => {
              const isSelected = option.id === selectedOption.id;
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
            })}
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
                  Follow every step here, takes {selectedOption.turnaroundLabel}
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
            onPress={() =>
              router.replace({
                pathname: '/process/status/[id]',
                params: {
                  id: holding.id,
                  product: selectedOption.name,
                },
              })
            }
            style={processStyles.ctaButton}
          >
            <Text style={processStyles.ctaText}>Start processing</Text>
          </Pressable>
        </SafeAreaView>
      </View>
    </View>
  );
}

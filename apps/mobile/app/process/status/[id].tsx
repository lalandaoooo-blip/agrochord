import {
  AGROCHORD_PALETTE,
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, Check } from 'lucide-react-native';
import { useMemo } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MOCK_PORTFOLIO_HOLDINGS } from '@/data/mock-portfolio';
import { useThemedStyles } from '@/hooks/use-app-theme';

interface ProcessingStageItem {
  id: string;
  title: string;
  caption: string;
  state: 'done' | 'active' | 'pending';
}

const PROCESSING_STAGES: readonly ProcessingStageItem[] = [
  {
    id: 'received',
    title: 'Received at the processing centre',
    caption: 'Day 1',
    state: 'done',
  },
  {
    id: 'milling',
    title: 'Cleaning and milling',
    caption: 'In progress',
    state: 'active',
  },
  {
    id: 'packing',
    title: 'Packing & quality seal',
    caption: 'Next',
    state: 'pending',
  },
  {
    id: 'ready',
    title: 'Ready for you',
    caption: 'We will notify you',
    state: 'pending',
  },
];

function createProcessingStatusStyles(colors: AgrochordThemeColors) {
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
      paddingBottom: AGROCHORD_SPACING.xxl,
      gap: AGROCHORD_SPACING.md,
    },
    countdownCard: {
      backgroundColor: colors.brandDeep,
      borderRadius: AGROCHORD_RADII.xl,
      padding: AGROCHORD_SPACING.md + 2,
      gap: AGROCHORD_SPACING.xs + 2,
    },
    countdownLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      color: AGROCHORD_PALETTE.sageBackground,
    },
    countdownValue: {
      fontSize: 30,
      lineHeight: 36,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: AGROCHORD_PALETTE.white,
    },
    progressTrack: {
      height: 7,
      borderRadius: 4,
      backgroundColor: colors.brandForest,
      overflow: 'hidden' as const,
      marginTop: 2,
    },
    progressFill: {
      width: '50%' as const,
      height: 7,
      borderRadius: 4,
      backgroundColor: AGROCHORD_PALETTE.warmGold,
    },
    countdownCaption: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      color: AGROCHORD_PALETTE.sageBackground,
    },
    sectionTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    timelineCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.md,
    },
    stageRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    stageDoneCircle: {
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: colors.success,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    stageActiveCircle: {
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: colors.accent,
    },
    stagePendingCircle: {
      width: 24,
      height: 24,
      borderRadius: 12,
      borderWidth: 2,
      borderColor: colors.border,
    },
    stageCopy: {
      flex: 1,
      gap: 2,
    },
    stageTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    stageCaption: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      color: colors.textSecondary,
    },
    lockedActionButton: {
      backgroundColor: colors.surfaceSecondary,
      borderRadius: AGROCHORD_RADII.pill,
      borderWidth: 1,
      borderColor: colors.border,
      paddingVertical: AGROCHORD_SPACING.sm + 4,
      alignItems: 'center' as const,
      opacity: 0.65,
    },
    lockedActionText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textSecondary,
    },
    unlockBanner: {
      backgroundColor: colors.surfaceSecondary,
      borderRadius: AGROCHORD_RADII.lg,
      padding: AGROCHORD_SPACING.md,
    },
    unlockBannerText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      color: colors.textSecondary,
      textAlign: 'center' as const,
    },
  };
}

export default function ProcessingStatusScreen() {
  const router = useRouter();
  const { id, product } = useLocalSearchParams<{
    id?: string;
    product?: string;
  }>();
  const statusStyles = useThemedStyles(createProcessingStatusStyles);

  const holding = useMemo(
    () =>
      MOCK_PORTFOLIO_HOLDINGS.find((entry) => entry.id === id) ??
      MOCK_PORTFOLIO_HOLDINGS[0]!,
    [id],
  );
  const productName =
    typeof product === 'string' && product.length > 0
      ? product
      : 'Processed product';

  return (
    <View style={statusStyles.screenContainer}>
      <StatusBar style="light" />
      <SafeAreaView edges={['top']} style={statusStyles.topSafeArea}>
        <View style={statusStyles.topBarRow}>
          <Pressable
            onPress={() => router.back()}
            style={statusStyles.backButton}
          >
            <ArrowLeft color={AGROCHORD_PALETTE.white} size={20} />
          </Pressable>
          <View style={statusStyles.topTitles}>
            <Text style={statusStyles.topTitle}>Processing</Text>
            <Text style={statusStyles.topSubtitle}>
              {holding.title} to {productName.toLowerCase()}
            </Text>
          </View>
        </View>
      </SafeAreaView>

      <View style={statusStyles.sheetBody}>
        <ScrollView
          contentContainerStyle={statusStyles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={statusStyles.countdownCard}>
            <Text style={statusStyles.countdownLabel}>Ready in about</Text>
            <Text style={statusStyles.countdownValue}>5 days</Text>
            <View style={statusStyles.progressTrack}>
              <View style={statusStyles.progressFill} />
            </View>
            <Text style={statusStyles.countdownCaption}>
              Day 5 of about 10
            </Text>
          </View>

          <Text style={statusStyles.sectionTitle}>Progress</Text>

          <View style={statusStyles.timelineCard}>
            {PROCESSING_STAGES.map((stage) => (
              <View key={stage.id} style={statusStyles.stageRow}>
                {stage.state === 'done' ? (
                  <View style={statusStyles.stageDoneCircle}>
                    <Check color={AGROCHORD_PALETTE.white} size={14} />
                  </View>
                ) : stage.state === 'active' ? (
                  <View style={statusStyles.stageActiveCircle} />
                ) : (
                  <View style={statusStyles.stagePendingCircle} />
                )}

                <View style={statusStyles.stageCopy}>
                  <Text style={statusStyles.stageTitle}>{stage.title}</Text>
                  <Text style={statusStyles.stageCaption}>{stage.caption}</Text>
                </View>
              </View>
            ))}
          </View>

          <Text style={statusStyles.sectionTitle}>When it is ready</Text>

          <View style={statusStyles.lockedActionButton}>
            <Text style={statusStyles.lockedActionText}>
              Sell at premium price
            </Text>
          </View>

          <View style={statusStyles.lockedActionButton}>
            <Text style={statusStyles.lockedActionText}>Deliver to me</Text>
          </View>

          <View style={statusStyles.unlockBanner}>
            <Text style={statusStyles.unlockBannerText}>
              Both options unlock when processing is finished.
            </Text>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

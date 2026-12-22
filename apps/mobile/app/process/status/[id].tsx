import {
  AGROCHORD_PALETTE,
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, Check } from 'lucide-react-native';
import { useMemo } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemedStyles } from '@/hooks/use-app-theme';
import { useHoldingDetail } from '@/hooks/use-holding-detail';
import { AGROCHORD_QUERY_KEYS } from '@/hooks/use-live-queries';
import { agrochordApiClient } from '@/services/api-client';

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
  const targetHoldingId = typeof id === 'string' ? id : '';
  const { holding } = useHoldingDetail(targetHoldingId);

  const fulfillmentQuery = useQuery({
    queryKey: AGROCHORD_QUERY_KEYS.holdingFulfillment(targetHoldingId),
    queryFn: () => agrochordApiClient.getHoldingFulfillment(targetHoldingId),
    enabled: Boolean(targetHoldingId),
  });

  const latestOrder = fulfillmentQuery.data?.[0] ?? null;

  const stages = useMemo<readonly ProcessingStageItem[]>(() => {
    if (!latestOrder || latestOrder.timeline.length === 0) {
      return PROCESSING_STAGES;
    }

    let seenIncomplete = false;
    return latestOrder.timeline.map((step) => {
      if (step.completed) {
        return {
          id: step.status,
          title: step.label,
          caption: step.timestamp
            ? new Date(step.timestamp).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
              })
            : 'Completed',
          state: 'done' as const,
        };
      }
      if (!seenIncomplete) {
        seenIncomplete = true;
        return {
          id: step.status,
          title: step.label,
          caption: 'In progress',
          state: 'active' as const,
        };
      }
      return {
        id: step.status,
        title: step.label,
        caption: 'Next',
        state: 'pending' as const,
      };
    });
  }, [latestOrder]);

  const productName =
    latestOrder?.optionLabel ??
    (typeof product === 'string' && product.length > 0
      ? product
      : 'Fulfillment order');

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
            <Text style={statusStyles.topTitle}>Fulfillment</Text>
            <Text style={statusStyles.topSubtitle}>
              {holding.title} · {productName}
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
            <Text style={statusStyles.countdownLabel}>Order Status</Text>
            <Text style={statusStyles.countdownValue}>
              {latestOrder ? latestOrder.status.replace(/_/g, ' ') : 'In Progress'}
            </Text>
            <View style={statusStyles.progressTrack}>
              <View style={statusStyles.progressFill} />
            </View>
            <Text style={statusStyles.countdownCaption}>
              {latestOrder
                ? `Reference: ${latestOrder.reference}`
                : 'Loading fulfillment timeline...'}
            </Text>
          </View>

          <Text style={statusStyles.sectionTitle}>Progress</Text>

          <View style={statusStyles.timelineCard}>
            {stages.map((stage) => (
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

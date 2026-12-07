import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import { useRouter } from 'expo-router';
import { CircleCheck, Handshake } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { SettingsHeader } from '@/components/settings/settings-header';
import { SettingsHeroBadge } from '@/components/settings/settings-hero-badge';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { useSettingsStore } from '@/stores/use-settings-store';

const BULK_ORDER_BENEFITS: readonly string[] = [
  'Lower 8% selling fee (vs. 10% standard market fee)',
  'Automatic matching when your assets are ready',
  'Filled oldest-first with verified business buyers',
];

function createBulkOrdersStyles(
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
    calloutBox: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      backgroundColor: isDark ? colors.surface : colors.surfaceElevated,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: isDark ? colors.border : '#D2E1C6',
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingVertical: AGROCHORD_SPACING.sm + 2,
      gap: AGROCHORD_SPACING.sm,
    },
    calloutText: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: colors.textPrimary,
    },
    toggleCard: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      backgroundColor: isDark ? colors.surfaceElevated : colors.brandForest,
      borderRadius: AGROCHORD_RADII.lg + 2,
      borderCurve: 'continuous' as const,
      borderWidth: isDark ? 1 : 0,
      borderColor: colors.border,
      paddingHorizontal: AGROCHORD_SPACING.md + 2,
      paddingVertical: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.sm,
    },
    toggleTextGroup: {
      flex: 1,
      gap: 2,
    },
    toggleLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: isDark ? colors.textPrimary : colors.textOnDarkSurface,
    },
    toggleStatusCaption: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 18,
      color: isDark ? colors.textSecondary : 'rgba(241, 245, 235, 0.8)',
    },
    benefitsSection: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg + 2,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.sm + 2,
    },
    benefitsHeading: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    benefitRow: {
      flexDirection: 'row' as const,
      alignItems: 'flex-start' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    benefitText: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 21,
      color: colors.textSecondary,
    },
    savedNotice: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      backgroundColor: colors.successSoft,
      borderRadius: AGROCHORD_RADII.md,
      paddingVertical: AGROCHORD_SPACING.xs + 2,
      paddingHorizontal: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.xs,
    },
    savedNoticeText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 19,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.success,
    },
    saveButton: {
      height: 52,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      marginTop: AGROCHORD_SPACING.xs,
    },
    saveButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
  };
}

export default function JoinBulkOrdersScreen() {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const styles = useThemedStyles(createBulkOrdersStyles);

  const storedEnabled = useSettingsStore((state) => state.joinBulkOrders);
  const setJoinBulkOrders = useSettingsStore(
    (state) => state.setJoinBulkOrders,
  );

  const [draftEnabled, setDraftEnabled] = useState(storedEnabled);
  const [savedConfirmed, setSavedConfirmed] = useState(false);

  useEffect(() => {
    setDraftEnabled(storedEnabled);
  }, [storedEnabled]);

  const handleToggleDraft = (nextValue: boolean) => {
    setDraftEnabled(nextValue);
    setSavedConfirmed(false);
  };

  const handleSaveChanges = () => {
    setJoinBulkOrders(draftEnabled);
    setSavedConfirmed(true);
    setTimeout(() => {
      router.back();
    }, 550);
  };

  return (
    <View style={styles.screenContainer}>
      <SettingsHeader title="Join Bulk Orders" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <SettingsHeroBadge
          icon={
            <Handshake
              color={isDark ? colors.primary : colors.textPrimary}
              size={30}
              strokeWidth={1.9}
            />
          }
          title="Join Bulk Orders"
          subtitle="Allow verified businesses to buy your ready assets automatically at a lower 8% fee."
        />

        <View style={styles.calloutBox}>
          <CircleCheck color={colors.success} size={20} strokeWidth={2.2} />
          <Text style={styles.calloutText}>
            Open to all Agrochord investors. Ready assets are matched oldest-first with verified business buyers.
          </Text>
        </View>

        <View style={styles.toggleCard}>
          <View style={styles.toggleTextGroup}>
            <Text style={styles.toggleLabel}>Join bulk orders</Text>
            <Text style={styles.toggleStatusCaption}>
              {draftEnabled
                ? 'Active for eligible ready holdings'
                : 'Opted out — manual sales only'}
            </Text>
          </View>
          <Switch
            value={draftEnabled}
            onValueChange={handleSaveSwitchChange(handleToggleDraft)}
            trackColor={{
              false: isDark ? colors.border : 'rgba(255, 255, 255, 0.25)',
              true: colors.success,
            }}
            thumbColor={colors.surface}
            accessibilityLabel="Join bulk orders"
          />
        </View>

        <View style={styles.benefitsSection}>
          <Text style={styles.benefitsHeading}>Benefits</Text>
          {BULK_ORDER_BENEFITS.map((benefitText) => (
            <View key={benefitText} style={styles.benefitRow}>
              <CircleCheck
                color={colors.success}
                size={18}
                strokeWidth={2.2}
                style={{ marginTop: 2 }}
              />
              <Text style={styles.benefitText}>{benefitText}</Text>
            </View>
          ))}
        </View>

        {savedConfirmed ? (
          <View style={styles.savedNotice}>
            <CircleCheck color={colors.success} size={17} strokeWidth={2.2} />
            <Text style={styles.savedNoticeText}>
              Bulk order preference saved
            </Text>
          </View>
        ) : null}

        <Pressable
          onPress={handleSaveChanges}
          accessibilityRole="button"
          accessibilityLabel="Save Changes"
          style={({ pressed }) => [
            styles.saveButton,
            pressed ? { opacity: 0.88 } : null,
          ]}
        >
          <Text style={styles.saveButtonText}>Save Changes</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

function handleSaveSwitchChange(handler: (nextValue: boolean) => void) {
  return (nextValue: boolean) => handler(nextValue);
}

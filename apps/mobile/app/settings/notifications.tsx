import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import { Bell, CalendarClock, Info, ShieldCheck, Sprout } from 'lucide-react-native';
import { ScrollView, Switch, Text, View } from 'react-native';
import { SettingsHeader } from '@/components/settings/settings-header';
import { SettingsRow } from '@/components/settings/settings-row';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { useSettingsStore } from '@/stores/use-settings-store';

function createNotificationsStyles(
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
    introText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 22,
      color: colors.textSecondary,
      textAlign: 'center' as const,
      paddingHorizontal: AGROCHORD_SPACING.md,
      marginBottom: AGROCHORD_SPACING.xxs,
    },
    groupCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg + 2,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: 'hidden' as const,
    },
    infoBox: {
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
    infoText: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 20,
      color: colors.textPrimary,
    },
  };
}

export default function NotificationPreferencesScreen() {
  const { colors, isDark } = useAppTheme();
  const styles = useThemedStyles(createNotificationsStyles);

  const farmUpdatesEnabled = useSettingsStore(
    (state) => state.farmUpdatesEnabled,
  );
  const plotPaymentRemindersEnabled = useSettingsStore(
    (state) => state.plotPaymentRemindersEnabled,
  );
  const generalUpdatesEnabled = useSettingsStore(
    (state) => state.generalUpdatesEnabled,
  );
  const capitalProtectionAlertsEnabled = useSettingsStore(
    (state) => state.capitalProtectionAlertsEnabled,
  );
  const toggleFarmUpdatesEnabled = useSettingsStore(
    (state) => state.toggleFarmUpdatesEnabled,
  );
  const togglePlotPaymentRemindersEnabled = useSettingsStore(
    (state) => state.togglePlotPaymentRemindersEnabled,
  );
  const toggleGeneralUpdatesEnabled = useSettingsStore(
    (state) => state.toggleGeneralUpdatesEnabled,
  );
  const toggleCapitalProtectionAlertsEnabled = useSettingsStore(
    (state) => state.toggleCapitalProtectionAlertsEnabled,
  );

  const trackColors = {
    false: colors.border,
    true: isDark ? colors.success : colors.primary,
  };

  return (
    <View style={styles.screenContainer}>
      <SettingsHeader title="Notification Preferences" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={styles.introText}>
          Choose what kind of updates you want to receive.
        </Text>

        <View style={styles.groupCard}>
          <SettingsRow
            icon={
              <Sprout
                color={isDark ? colors.primary : colors.textPrimary}
                size={19}
                strokeWidth={2}
              />
            }
            title="Farm Updates"
            subtitle="Delays, growth and harvest news"
            showChevron={false}
            showDivider
            rightAccessory={
              <Switch
                value={farmUpdatesEnabled}
                onValueChange={toggleFarmUpdatesEnabled}
                trackColor={trackColors}
                thumbColor={colors.surface}
                accessibilityLabel="Farm Updates"
              />
            }
          />

          <SettingsRow
            icon={
              <CalendarClock
                color={isDark ? colors.primary : colors.textPrimary}
                size={19}
                strokeWidth={2}
              />
            }
            title="Plot Payment Reminders"
            subtitle="Get reminded about upcoming payments"
            showChevron={false}
            showDivider
            rightAccessory={
              <Switch
                value={plotPaymentRemindersEnabled}
                onValueChange={togglePlotPaymentRemindersEnabled}
                trackColor={trackColors}
                thumbColor={colors.surface}
                accessibilityLabel="Plot Payment Reminders"
              />
            }
          />

          <SettingsRow
            icon={
              <ShieldCheck
                color={isDark ? colors.primary : colors.textPrimary}
                size={19}
                strokeWidth={2}
              />
            }
            title="Capital Protection Alerts"
            subtitle="Be notified about your capital protection status"
            showChevron={false}
            showDivider
            rightAccessory={
              <Switch
                value={capitalProtectionAlertsEnabled}
                onValueChange={toggleCapitalProtectionAlertsEnabled}
                trackColor={trackColors}
                thumbColor={colors.surface}
                accessibilityLabel="Capital Protection Alerts"
              />
            }
          />

          <SettingsRow
            icon={
              <Bell
                color={isDark ? colors.primary : colors.textPrimary}
                size={19}
                strokeWidth={2}
              />
            }
            title="General Updates"
            subtitle="Product updates and important announcements"
            showChevron={false}
            rightAccessory={
              <Switch
                value={generalUpdatesEnabled}
                onValueChange={toggleGeneralUpdatesEnabled}
                trackColor={trackColors}
                thumbColor={colors.surface}
                accessibilityLabel="General Updates"
              />
            }
          />
        </View>

        <View style={styles.infoBox}>
          <Info color={colors.textPrimary} size={19} strokeWidth={2} />
          <Text style={styles.infoText}>
            You can still receive important account notifications such as security alerts and payout confirmations.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

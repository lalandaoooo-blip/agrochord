import type { ThemePreference } from '@agrochord/design-tokens';
import { Pressable, Text, View } from 'react-native';
import { ApiStatusBadge } from '@/components/api-status-badge';
import { ScreenShell } from '@/components/screen-shell';
import { TabPlaceholderCard } from '@/components/tab-placeholder-card';
import { useAppTheme } from '@/hooks/use-app-theme';

interface ThemeOption {
  value: ThemePreference;
  label: string;
}

const THEME_OPTIONS: readonly ThemeOption[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export default function SettingsScreen() {
  const { styles, preference, setPreference } = useAppTheme();

  return (
    <ScreenShell
      header={
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.screenTitle}>Settings</Text>
            <Text style={styles.screenSubtitle}>
              Profile, appearance & security
            </Text>
          </View>
          <ApiStatusBadge />
        </View>
      }
    >
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Appearance</Text>
        <Text style={styles.bodyText}>
          Switch between Light Sage and Deep Green Dark mode.
        </Text>
        <View style={styles.pillRow}>
          {THEME_OPTIONS.map((option) => {
            const isActive = option.value === preference;
            return (
              <Pressable
                key={option.value}
                onPress={() => setPreference(option.value)}
                style={[styles.pill, isActive ? styles.pillActive : null]}
              >
                <Text
                  style={[
                    styles.pillText,
                    isActive ? styles.pillTextActive : null,
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <TabPlaceholderCard
        title="Profile, KYC & Account Mode"
        description="Personal details, identity verification, linked bank accounts, notification preferences, and B2B account switching."
        phaseLabel="Phase 2"
      />
    </ScreenShell>
  );
}

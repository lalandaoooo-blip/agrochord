import { Text, View } from 'react-native';
import { ScreenShell } from '@/components/screen-shell';
import { TabPlaceholderCard } from '@/components/tab-placeholder-card';
import { useAppTheme } from '@/hooks/use-app-theme';

export default function FarmScreen() {
  const { styles } = useAppTheme();

  return (
    <ScreenShell
      header={
        <View>
          <Text style={styles.screenTitle}>My Farm</Text>
          <Text style={styles.screenSubtitle}>
            Land capacity, growth cycles & yields
          </Text>
        </View>
      }
    >
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <Text style={styles.sectionTitle}>Farmland Capacity</Text>
          <Text style={[styles.mutedText, styles.tabularNumber]}>
            0 / 0 units used
          </Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, styles.progressFillEmpty]} />
        </View>
        <Text style={styles.bodyText}>
          Subscribe to a land plan to unlock crop purchases and monitor capacity.
        </Text>
      </View>

      <TabPlaceholderCard
        title="Growth, Yields & Breeding"
        description="Track crop maturity dates, recurring egg yields from layer hens, breeding cohorts, and eligibility for sell, processing, or physical delivery."
        phaseLabel="Phase 1–2"
      />
    </ScreenShell>
  );
}

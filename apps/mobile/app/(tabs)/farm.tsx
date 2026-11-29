import { Text, View } from 'react-native';
import { ScreenShell } from '@/components/screen-shell';
import { TabPlaceholderCard } from '@/components/tab-placeholder-card';
import { themeStyles } from '@/styles/theme-styles';

export default function FarmScreen() {
  return (
    <ScreenShell
      header={
        <View>
          <Text style={themeStyles.screenTitle}>My Farm</Text>
          <Text style={themeStyles.screenSubtitle}>
            Land capacity, growth cycles & yields
          </Text>
        </View>
      }
    >
      <View style={themeStyles.card}>
        <View style={themeStyles.headerRow}>
          <Text style={themeStyles.sectionTitle}>Farmland Capacity</Text>
          <Text style={[themeStyles.mutedText, themeStyles.tabularNumber]}>
            0 / 0 units used
          </Text>
        </View>
        <View style={themeStyles.progressTrack}>
          <View style={[themeStyles.progressFill, { width: '0%' }]} />
        </View>
        <Text style={themeStyles.bodyText}>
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


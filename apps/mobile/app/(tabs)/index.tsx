import { formatNaira } from '@agrochord/types';
import { Text, View } from 'react-native';
import { ApiStatusBadge } from '@/components/api-status-badge';
import { ScreenShell } from '@/components/screen-shell';
import { TabPlaceholderCard } from '@/components/tab-placeholder-card';
import { useAppTheme } from '@/hooks/use-app-theme';

export default function HomeScreen() {
  const { styles } = useAppTheme();

  return (
    <ScreenShell
      header={
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.screenTitle}>Agrochord</Text>
            <Text style={styles.screenSubtitle}>Real Agricultural Assets</Text>
          </View>
          <ApiStatusBadge />
        </View>
      }
    >
      <View style={styles.heroCard}>
        <Text style={styles.heroLabel}>Total Portfolio Value</Text>
        <Text selectable style={styles.heroAmount}>
          {formatNaira(0)}
        </Text>
        <Text style={styles.heroMetaText}>
          0 active assets • Ready for Phase 1 trading
        </Text>
      </View>

      <View style={styles.bannerCard}>
        <Text style={styles.bannerTitle}>Tuesday Live Trading Day</Text>
        <Text style={styles.bodyText}>
          24-hour weekly agricultural trading session entry point (Phase 3).
        </Text>
      </View>

      <TabPlaceholderCard
        title="Portfolio & Quick Actions"
        description="Deposit NGN, subscribe to farmland capacity, and buy insured livestock, crops, and seeds."
        phaseLabel="Phase 1–2"
      />
    </ScreenShell>
  );
}

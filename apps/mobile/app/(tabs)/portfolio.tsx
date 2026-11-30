import { formatNaira } from '@agrochord/types';
import { Text, View } from 'react-native';
import { ScreenShell } from '@/components/screen-shell';
import { TabPlaceholderCard } from '@/components/tab-placeholder-card';
import { useAppTheme } from '@/hooks/use-app-theme';

export default function PortfolioScreen() {
  const { styles } = useAppTheme();

  return (
    <ScreenShell
      header={
        <View>
          <Text style={styles.screenTitle}>Portfolio</Text>
          <Text style={styles.screenSubtitle}>
            Asset performance, growth & maturity
          </Text>
        </View>
      }
    >
      <View style={styles.heroCard}>
        <Text style={styles.heroLabel}>Net Asset Value</Text>
        <Text selectable style={styles.heroAmount}>
          {formatNaira(84_275_000)}
        </Text>
        <Text style={styles.heroMetaText}>
          +12.5% (+₦93,450.00) • 30D return
        </Text>
      </View>

      <TabPlaceholderCard
        title="Holdings & Eligibility Actions"
        description="Full Robinhood-inspired portfolio breakdown, sell, processing, and physical delivery flows will be built right after the Home screen."
        phaseLabel="Next Screen"
      />
    </ScreenShell>
  );
}

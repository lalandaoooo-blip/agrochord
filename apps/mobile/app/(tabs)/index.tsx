import { formatNaira } from '@agrochord/types';
import { Text, View } from 'react-native';
import { ApiStatusBadge } from '@/components/api-status-badge';
import { ScreenShell } from '@/components/screen-shell';
import { TabPlaceholderCard } from '@/components/tab-placeholder-card';
import { themeStyles } from '@/styles/theme-styles';

export default function HomeScreen() {
  return (
    <ScreenShell
      header={
        <View style={themeStyles.headerRow}>
          <View>
            <Text style={themeStyles.screenTitle}>Agrochord</Text>
            <Text style={themeStyles.screenSubtitle}>
              Real Agricultural Assets
            </Text>
          </View>
          <ApiStatusBadge />
        </View>
      }
    >
      <View style={themeStyles.heroCard}>
        <Text style={themeStyles.heroLabel}>Total Portfolio Value</Text>
        <Text selectable style={themeStyles.heroAmount}>
          {formatNaira(0)}
        </Text>
        <Text style={themeStyles.heroMetaText}>
          0 active assets • Ready for Phase 1 trading
        </Text>
      </View>

      <View style={themeStyles.bannerCard}>
        <Text style={themeStyles.bannerTitle}>Tuesday Live Trading Day</Text>
        <Text style={themeStyles.bodyText}>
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


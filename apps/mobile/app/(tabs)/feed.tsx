import { Text, View } from 'react-native';
import { ScreenShell } from '@/components/screen-shell';
import { TabPlaceholderCard } from '@/components/tab-placeholder-card';
import { useAppTheme } from '@/hooks/use-app-theme';

export default function FeedScreen() {
  const { styles } = useAppTheme();

  return (
    <ScreenShell
      header={
        <View>
          <Text style={styles.screenTitle}>Community Live Feed</Text>
          <Text style={styles.screenSubtitle}>
            Market updates, farm posts & discussions
          </Text>
        </View>
      }
    >
      <TabPlaceholderCard
        title="Live Agrochord Stream"
        description="Share text, photos, trade cards, and farm updates with likes, comments, reposts, follows, and direct messages."
        phaseLabel="Phase 3"
      />
    </ScreenShell>
  );
}

import { Text, View } from 'react-native';
import { ScreenShell } from '@/components/screen-shell';
import { TabPlaceholderCard } from '@/components/tab-placeholder-card';
import { themeStyles } from '@/styles/theme-styles';

export default function FeedScreen() {
  return (
    <ScreenShell
      header={
        <View>
          <Text style={themeStyles.screenTitle}>Community Live Feed</Text>
          <Text style={themeStyles.screenSubtitle}>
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


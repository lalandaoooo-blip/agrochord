import { Tabs, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { AgrochordTabBar } from '@/components/agrochord-tab-bar';
import { CenterHubMenu } from '@/components/center-hub-menu';
import { useAppTheme } from '@/hooks/use-app-theme';

export default function TabsLayout() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const [hubOpen, setHubOpen] = useState(false);

  const handleOpenHub = useCallback(() => {
    setHubOpen(true);
  }, []);

  const handleCloseHub = useCallback(() => {
    setHubOpen(false);
  }, []);

  const handleOpenPlay = useCallback(() => {
    setHubOpen(false);
    router.push({ pathname: '/mini-farm' });
  }, [router]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Tabs
        screenOptions={{
          headerShown: false,
          sceneStyle: { backgroundColor: colors.background },
        }}
        tabBar={(props) => (
          <AgrochordTabBar
            {...props}
            onOpenPlay={handleOpenPlay}
            onOpenHub={handleOpenHub}
            isHubOpen={hubOpen}
          />
        )}
      >
        <Tabs.Screen name="index" options={{ title: 'Home' }} />
        <Tabs.Screen name="markets" options={{ title: 'Markets' }} />
        <Tabs.Screen name="portfolio" options={{ title: 'Portfolio' }} />
      </Tabs>

      <CenterHubMenu visible={hubOpen} onClose={handleCloseHub} />
    </View>
  );
}

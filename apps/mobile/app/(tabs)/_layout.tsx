import { AGROCHORD_LIGHT_COLORS } from '@agrochord/design-tokens';
import { Tabs } from 'expo-router';
import {
  BarChart3,
  Home,
  MessageSquare,
  Sprout,
  Wallet,
} from 'lucide-react-native';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: AGROCHORD_LIGHT_COLORS.primary,
        tabBarInactiveTintColor: AGROCHORD_LIGHT_COLORS.textMuted,
        tabBarStyle: {
          backgroundColor: AGROCHORD_LIGHT_COLORS.surface,
          borderTopColor: AGROCHORD_LIGHT_COLORS.border,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="markets"
        options={{
          title: 'Markets',
          tabBarIcon: ({ color, size }) => (
            <BarChart3 color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="farm"
        options={{
          title: 'My Farm',
          tabBarIcon: ({ color, size }) => <Sprout color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="feed"
        options={{
          title: 'Feed',
          tabBarIcon: ({ color, size }) => (
            <MessageSquare color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="wallet"
        options={{
          title: 'Wallet',
          tabBarIcon: ({ color, size }) => <Wallet color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}


import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAppTheme } from '@/hooks/use-app-theme';

export default function RootLayout() {
  const { isDark } = useAppTheme();
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
          },
        },
      }),
  );

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="asset/[id]" />
          <Stack.Screen name="buy/[id]" />
          <Stack.Screen name="buy/success" />
          <Stack.Screen name="hub/[feature]" />
        </Stack>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

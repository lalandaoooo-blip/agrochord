import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  DarkTheme,
  DefaultTheme,
  Stack,
  type Theme,
  ThemeProvider,
} from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BrandedSplashOverlay } from '@/components/shared/branded-splash-overlay';
import { useAppTheme } from '@/hooks/use-app-theme';
import { useAuthGate } from '@/hooks/use-auth-gate';

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

function RootNavigator() {
  const { isDark, colors } = useAppTheme();
  const { isGateReady } = useAuthGate();
  const [isSplashVisible, setIsSplashVisible] = useState(true);

  const navigationTheme = useMemo<Theme>(() => {
    const baseTheme = isDark ? DarkTheme : DefaultTheme;
    return {
      ...baseTheme,
      colors: {
        ...baseTheme.colors,
        background: colors.background,
        card: colors.surface,
        text: colors.textPrimary,
        border: colors.border,
        primary: colors.primary,
      },
    };
  }, [colors, isDark]);

  return (
    <ThemeProvider value={navigationTheme}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(auth)" options={{ animation: 'none' }} />
        <Stack.Screen name="(tabs)" options={{ animation: 'none' }} />
        <Stack.Screen name="asset/[id]" />
        <Stack.Screen name="holding/[id]" />
        <Stack.Screen name="buy/[id]" />
        <Stack.Screen name="buy/success" />
        <Stack.Screen name="sell/[id]" />
        <Stack.Screen name="process/[id]" />
        <Stack.Screen name="process/status/[id]" />
        <Stack.Screen name="eggs/[id]" />
        <Stack.Screen name="returns/index" />
        <Stack.Screen name="land/manage" />
        <Stack.Screen name="shop/index" />
        <Stack.Screen name="shop/[id]" />
        <Stack.Screen name="shop/cart" />
        <Stack.Screen name="shop/checkout" />
        <Stack.Screen name="shop/order-success" />
        <Stack.Screen name="shop/order/[id]" />
        <Stack.Screen name="shop/seller/index" />
        <Stack.Screen name="shop/seller/new" />
        <Stack.Screen name="wallet/index" />
        <Stack.Screen name="wallet/top-up" />
        <Stack.Screen name="wallet/withdraw" />
        <Stack.Screen name="wallet/transactions/index" />
        <Stack.Screen name="wallet/transactions/[id]" />
        <Stack.Screen name="settings/index" />
        <Stack.Screen name="settings/bulk-orders" />
        <Stack.Screen name="settings/notifications" />
        <Stack.Screen name="settings/verification" />
        <Stack.Screen name="settings/security" />
        <Stack.Screen name="settings/help" />
        <Stack.Screen name="community/index" />
        <Stack.Screen name="community/create" />
        <Stack.Screen name="community/post/[id]" />
        <Stack.Screen name="community/question/[id]" />
        <Stack.Screen name="community/profile/[id]" />
        <Stack.Screen name="profile/index" />
        <Stack.Screen name="profile/edit" />
        <Stack.Screen name="notifications/index" />
        <Stack.Screen name="notifications/[id]" />
        <Stack.Screen name="mini-farm/index" />
        <Stack.Screen name="mini-farm/tap-to-grow" />
        <Stack.Screen name="mini-farm/farm-yard" />
        <Stack.Screen name="mini-farm/plot/[plotId]" />
        <Stack.Screen name="hub/[feature]" />
      </Stack>

      {isSplashVisible ? (
        <BrandedSplashOverlay
          isAppReady={isGateReady}
          onFinish={() => setIsSplashVisible(false)}
        />
      ) : null}
    </ThemeProvider>
  );
}

export default function RootLayout() {
  const { colors } = useAppTheme();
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
    <SafeAreaProvider style={{ flex: 1, backgroundColor: colors.background }}>
      <QueryClientProvider client={queryClient}>
        <RootNavigator />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

import {
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ChevronLeft } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ComingSoonPencilCanvas } from '@/components/hub/coming-soon-pencil-canvas';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

const HUB_FEATURE_TITLES: Record<string, string> = {
  breeding: 'Breeding',
  'price-alerts': 'Price Alerts',
  'b2b-bulk': 'B2B Bulk',
  'land-plans': 'Land Plans',
  notifications: 'Notifications',
  'tuesday-live': 'Tuesday Live',
};

function createHubComingSoonStyles(colors: AgrochordThemeColors) {
  return {
    screenContainer: {
      flex: 1,
      backgroundColor: colors.background,
    },
    topSafeArea: {
      backgroundColor: colors.background,
    },
    headerBar: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingVertical: AGROCHORD_SPACING.xs + 2,
    },
    backButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    headerTitle: {
      flex: 1,
      textAlign: 'center' as const,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg + 1,
      lineHeight: 26,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    headerSpacer: {
      width: 40,
    },
    stageContainer: {
      flex: 1,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      paddingHorizontal: AGROCHORD_SPACING.sm,
      paddingBottom: AGROCHORD_SPACING.xxl,
    },
  };
}

export default function HubFeatureScreen() {
  const { feature } = useLocalSearchParams<{ feature?: string }>();
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const styles = useThemedStyles(createHubComingSoonStyles);

  const featureSlug = typeof feature === 'string' ? feature : '';
  const pageTitle = HUB_FEATURE_TITLES[featureSlug] ?? 'Coming Soon';

  return (
    <View style={styles.screenContainer}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <SafeAreaView edges={['top']} style={styles.topSafeArea}>
        <View style={styles.headerBar}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={`Back from ${pageTitle}`}
            style={({ pressed }) => [
              styles.backButton,
              pressed ? { opacity: 0.7 } : null,
            ]}
          >
            <ChevronLeft color={colors.textPrimary} size={24} strokeWidth={2.2} />
          </Pressable>

          <Text numberOfLines={1} style={styles.headerTitle}>
            {pageTitle}
          </Text>

          <View style={styles.headerSpacer} />
        </View>
      </SafeAreaView>

      <View style={styles.stageContainer}>
        <ComingSoonPencilCanvas />
      </View>
    </View>
  );
}

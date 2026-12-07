import {
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

interface SettingsHeaderProps {
  title: string;
}

function createHeaderStyles(colors: AgrochordThemeColors) {
  return {
    safeArea: {
      backgroundColor: colors.background,
    },
    bar: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingVertical: AGROCHORD_SPACING.xs + 2,
    },
    backButton: {
      width: 38,
      height: 38,
      borderRadius: 19,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    title: {
      flex: 1,
      textAlign: 'center' as const,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg + 1,
      lineHeight: 26,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    spacer: {
      width: 38,
    },
  };
}

export function SettingsHeader({ title }: SettingsHeaderProps) {
  const router = useRouter();
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createHeaderStyles);

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <View style={styles.bar}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={`Back from ${title}`}
          style={({ pressed }) => [
            styles.backButton,
            pressed ? { opacity: 0.7 } : null,
          ]}
        >
          <ChevronLeft color={colors.textPrimary} size={24} strokeWidth={2.2} />
        </Pressable>

        <Text numberOfLines={1} style={styles.title}>
          {title}
        </Text>

        <View style={styles.spacer} />
      </View>
    </SafeAreaView>
  );
}

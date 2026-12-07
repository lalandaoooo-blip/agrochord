import {
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

interface CommunityHeaderProps {
  title?: string;
  alignTitle?: 'left' | 'center';
  rightAction?: ReactNode;
}

function createCommunityHeaderStyles(colors: AgrochordThemeColors) {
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
      gap: AGROCHORD_SPACING.xs,
    },
    backButton: {
      width: 38,
      height: 38,
      borderRadius: 19,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    titleCenter: {
      flex: 1,
      textAlign: 'center' as const,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg + 1,
      lineHeight: 26,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    titleLeft: {
      flex: 1,
      textAlign: 'left' as const,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xxl - 2,
      lineHeight: 32,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    rightSlot: {
      minWidth: 38,
      alignItems: 'flex-end' as const,
      justifyContent: 'center' as const,
    },
  };
}

export function CommunityHeader({
  title,
  alignTitle = 'center',
  rightAction,
}: CommunityHeaderProps) {
  const router = useRouter();
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createCommunityHeaderStyles);

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <View style={styles.bar}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={title ? `Back from ${title}` : 'Back'}
          style={({ pressed }) => [
            styles.backButton,
            pressed ? { opacity: 0.7 } : null,
          ]}
        >
          <ChevronLeft color={colors.textPrimary} size={24} strokeWidth={2.2} />
        </Pressable>

        {title ? (
          <Text
            numberOfLines={1}
            style={
              alignTitle === 'left' ? styles.titleLeft : styles.titleCenter
            }
          >
            {title}
          </Text>
        ) : (
          <View style={styles.titleCenter} />
        )}

        <View style={styles.rightSlot}>{rightAction ?? null}</View>
      </View>
    </SafeAreaView>
  );
}

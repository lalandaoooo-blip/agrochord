import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, CircleAlert, CircleCheck } from 'lucide-react-native';
import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

interface AuthScreenShellProps {
  title: string;
  subtitle: string;
  headerTitle?: string;
  showBackButton?: boolean;
  onPressBack?: () => void;
  banner?: {
    tone: 'error' | 'success';
    message: string;
  } | null;
  children: ReactNode;
  footer?: ReactNode;
}

function createAuthShellStyles(colors: AgrochordThemeColors) {
  return {
    screenContainer: {
      flex: 1,
      backgroundColor: colors.background,
    },
    topSafeArea: {
      backgroundColor: colors.background,
    },
    headerRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xs,
      paddingBottom: AGROCHORD_SPACING.sm,
      minHeight: 52,
    },
    backButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    headerTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg,
      lineHeight: 24,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      letterSpacing: -0.2,
    },
    headerSpacer: {
      width: 40,
    },
    keyboardView: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: AGROCHORD_SPACING.lg,
      paddingTop: AGROCHORD_SPACING.sm,
      gap: AGROCHORD_SPACING.lg,
    },
    headingBlock: {
      gap: 6,
    },
    title: {
      fontSize: 28,
      lineHeight: 34,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      letterSpacing: -0.5,
    },
    subtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 21,
      color: colors.textSecondary,
    },
    bannerBox: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs + 2,
      borderRadius: AGROCHORD_RADII.md,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      paddingHorizontal: AGROCHORD_SPACING.sm + 2,
      paddingVertical: AGROCHORD_SPACING.sm,
    },
    bannerError: {
      backgroundColor: colors.errorSoft,
      borderColor: colors.error,
    },
    bannerSuccess: {
      backgroundColor: colors.successSoft,
      borderColor: colors.success,
    },
    bannerText: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
    },
    bannerErrorText: {
      color: colors.error,
    },
    bannerSuccessText: {
      color: colors.success,
    },
    bodyWrap: {
      gap: AGROCHORD_SPACING.md,
    },
    footerWrap: {
      marginTop: 'auto' as const,
      paddingTop: AGROCHORD_SPACING.lg,
      alignItems: 'center' as const,
    },
  };
}

export function AuthScreenShell({
  title,
  subtitle,
  headerTitle,
  showBackButton = true,
  onPressBack,
  banner,
  children,
  footer,
}: AuthScreenShellProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useAppTheme();
  const styles = useThemedStyles(createAuthShellStyles);

  const handleBackPress = () => {
    if (onPressBack) {
      onPressBack();
      return;
    }
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/(auth)/welcome');
  };

  return (
    <View style={styles.screenContainer}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <SafeAreaView edges={['top']} style={styles.topSafeArea}>
        <View style={styles.headerRow}>
          {showBackButton ? (
            <Pressable
              onPress={handleBackPress}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              style={({ pressed }) => [
                styles.backButton,
                pressed ? { opacity: 0.7 } : null,
              ]}
            >
              <ArrowLeft
                color={colors.textPrimary}
                size={22}
                strokeWidth={2.2}
              />
            </Pressable>
          ) : (
            <View style={styles.headerSpacer} />
          )}

          {headerTitle ? (
            <Text style={styles.headerTitle}>{headerTitle}</Text>
          ) : (
            <View />
          )}

          <View style={styles.headerSpacer} />
        </View>
      </SafeAreaView>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom + 24, 32) },
          ]}
        >
          <View style={styles.headingBlock}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>

          {banner ? (
            <View
              style={[
                styles.bannerBox,
                banner.tone === 'error'
                  ? styles.bannerError
                  : styles.bannerSuccess,
              ]}
            >
              {banner.tone === 'error' ? (
                <CircleAlert color={colors.error} size={18} strokeWidth={2.2} />
              ) : (
                <CircleCheck
                  color={colors.success}
                  size={18}
                  strokeWidth={2.2}
                />
              )}
              <Text
                style={[
                  styles.bannerText,
                  banner.tone === 'error'
                    ? styles.bannerErrorText
                    : styles.bannerSuccessText,
                ]}
              >
                {banner.message}
              </Text>
            </View>
          ) : null}

          <View style={styles.bodyWrap}>{children}</View>

          {footer ? <View style={styles.footerWrap}>{footer}</View> : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import { ChevronRight } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

interface SettingsRowBadge {
  label: string;
  tone: 'success' | 'warning' | 'neutral';
}

interface SettingsRowProps {
  icon: ReactNode;
  title: string;
  subtitle?: string;
  badge?: SettingsRowBadge;
  rightAccessory?: ReactNode;
  showChevron?: boolean;
  showDivider?: boolean;
  onPress?: () => void;
}

function createRowStyles(
  colors: AgrochordThemeColors,
  mode: ResolvedTheme,
) {
  const isDark = mode === 'dark';

  return {
    pressable: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingVertical: AGROCHORD_SPACING.sm + 2,
      gap: AGROCHORD_SPACING.sm,
    },
    pressed: {
      opacity: 0.76,
    },
    iconWrap: {
      width: 40,
      height: 40,
      borderRadius: AGROCHORD_RADII.md,
      backgroundColor: isDark ? colors.surfaceSecondary : colors.primarySoft,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    textGroup: {
      flex: 1,
      gap: 2,
    },
    title: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    subtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 18,
      color: colors.textSecondary,
    },
    rightGroup: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    badgePill: {
      paddingHorizontal: AGROCHORD_SPACING.xs + 2,
      paddingVertical: 3,
      borderRadius: AGROCHORD_RADII.pill,
    },
    badgeSuccessBg: {
      backgroundColor: colors.successSoft,
    },
    badgeWarningBg: {
      backgroundColor: colors.warningSoft,
    },
    badgeNeutralBg: {
      backgroundColor: colors.surfaceSecondary,
    },
    badgeText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
    },
    badgeSuccessText: {
      color: colors.success,
    },
    badgeWarningText: {
      color: colors.warning,
    },
    badgeNeutralText: {
      color: colors.textSecondary,
    },
    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
      marginLeft: AGROCHORD_SPACING.md + 40 + AGROCHORD_SPACING.sm,
      marginRight: AGROCHORD_SPACING.md,
    },
  };
}

export function SettingsRow({
  icon,
  title,
  subtitle,
  badge,
  rightAccessory,
  showChevron = true,
  showDivider = false,
  onPress,
}: SettingsRowProps) {
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createRowStyles);

  const badgeBgStyle =
    badge?.tone === 'success'
      ? styles.badgeSuccessBg
      : badge?.tone === 'warning'
        ? styles.badgeWarningBg
        : styles.badgeNeutralBg;

  const badgeTextStyle =
    badge?.tone === 'success'
      ? styles.badgeSuccessText
      : badge?.tone === 'warning'
        ? styles.badgeWarningText
        : styles.badgeNeutralText;

  const content = (
    <View style={styles.pressable}>
      <View style={styles.iconWrap}>{icon}</View>
      <View style={styles.textGroup}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      <View style={styles.rightGroup}>
        {badge ? (
          <View style={[styles.badgePill, badgeBgStyle]}>
            <Text style={[styles.badgeText, badgeTextStyle]}>
              {badge.label}
            </Text>
          </View>
        ) : null}
        {rightAccessory ?? null}
        {showChevron ? (
          <ChevronRight color={colors.textSecondary} size={18} strokeWidth={2} />
        ) : null}
      </View>
    </View>
  );

  return (
    <View>
      {onPress ? (
        <Pressable
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={title}
          style={({ pressed }) => (pressed ? styles.pressed : null)}
        >
          {content}
        </Pressable>
      ) : (
        content
      )}
      {showDivider ? <View style={styles.divider} /> : null}
    </View>
  );
}

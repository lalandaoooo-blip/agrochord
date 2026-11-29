import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  getAgrochordColors,
  getAgrochordShadows,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import { StyleSheet } from 'react-native';

export function createThemeStyles(mode: ResolvedTheme) {
  const colors = getAgrochordColors(mode);
  const shadows = getAgrochordShadows(mode);
  const isDark = mode === 'dark';

  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollContent: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.md,
      paddingBottom: AGROCHORD_SPACING.xxl,
      gap: AGROCHORD_SPACING.md,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: AGROCHORD_SPACING.sm,
    },
    buttonRow: {
      flexDirection: 'row',
      gap: AGROCHORD_SPACING.sm,
    },
    flexItem: {
      flex: 1,
    },
    marketListContainer: {
      minHeight: 260,
    },
    listSeparator: {
      height: AGROCHORD_SPACING.sm,
    },
    screenTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xl,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xl,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    screenSubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.sm,
      color: colors.textSecondary,
    },
    sectionTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    bodyText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.sm,
      color: colors.textSecondary,
    },
    mutedText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xs,
      color: colors.textMuted,
    },
    tabularNumber: {
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    gainText: {
      color: colors.success,
    },
    lossText: {
      color: colors.error,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous',
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.sm,
      boxShadow: shadows.card,
    },
    secondaryCard: {
      backgroundColor: colors.surfaceSecondary,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous',
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.sm,
    },
    heroCard: {
      backgroundColor: isDark ? colors.brandDeep : colors.brandForest,
      borderRadius: AGROCHORD_RADII.xl,
      borderCurve: 'continuous',
      borderWidth: isDark ? 1 : 0,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.lg,
      gap: AGROCHORD_SPACING.sm,
      boxShadow: shadows.elevated,
    },
    heroLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xs,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.accent,
      textTransform: 'uppercase',
      letterSpacing: 0.6,
    },
    heroAmount: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.display,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.display,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnDarkSurface,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    heroMetaText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.sm,
      color: colors.surfaceSecondary,
    },
    bannerCard: {
      backgroundColor: colors.accentSoft,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous',
      borderWidth: 1,
      borderColor: colors.accent,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.xxs,
    },
    bannerTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    pillRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: AGROCHORD_SPACING.xs,
    },
    pill: {
      paddingHorizontal: AGROCHORD_SPACING.sm,
      paddingVertical: AGROCHORD_SPACING.xxs + 2,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    pillActive: {
      backgroundColor: colors.primarySoft,
      borderColor: colors.primary,
    },
    pillText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xs,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: colors.textSecondary,
    },
    pillTextActive: {
      color: isDark ? colors.accent : colors.brandForest,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
    },
    progressTrack: {
      height: 10,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.surfaceSecondary,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.success,
    },
    progressFillEmpty: {
      width: '0%',
    },
    primaryButton: {
      backgroundColor: colors.primary,
      borderRadius: AGROCHORD_RADII.md,
      borderCurve: 'continuous',
      paddingVertical: AGROCHORD_SPACING.sm,
      paddingHorizontal: AGROCHORD_SPACING.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    primaryButtonDisabled: {
      opacity: 0.55,
    },
    primaryButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textOnPrimary,
    },
    accentButton: {
      backgroundColor: colors.accent,
      borderRadius: AGROCHORD_RADII.md,
      borderCurve: 'continuous',
      paddingVertical: AGROCHORD_SPACING.sm,
      paddingHorizontal: AGROCHORD_SPACING.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    accentButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnAccent,
    },
    secondaryButton: {
      backgroundColor: colors.surfaceSecondary,
      borderRadius: AGROCHORD_RADII.md,
      borderCurve: 'continuous',
      borderWidth: 1,
      borderColor: colors.border,
      paddingVertical: AGROCHORD_SPACING.sm,
      paddingHorizontal: AGROCHORD_SPACING.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    secondaryButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    tabBar: {
      backgroundColor: colors.surface,
      borderTopColor: colors.border,
    },
  });
}

export const LIGHT_THEME_STYLES = createThemeStyles('light');
export const DARK_THEME_STYLES = createThemeStyles('dark');

export type ThemeStyles = typeof LIGHT_THEME_STYLES;
export const themeStyles = LIGHT_THEME_STYLES;

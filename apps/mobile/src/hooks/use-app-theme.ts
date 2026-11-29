import {
  getAgrochordColors,
  getAgrochordShadows,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import { useMemo } from 'react';
import { StyleSheet, useColorScheme } from 'react-native';
import { useThemeStore } from '@/stores/theme-store';
import {
  DARK_THEME_STYLES,
  LIGHT_THEME_STYLES,
} from '@/styles/theme-styles';

export function useAppTheme() {
  const systemScheme = useColorScheme();
  const preference = useThemeStore((state) => state.preference);
  const setPreference = useThemeStore((state) => state.setPreference);

  const mode: ResolvedTheme =
    preference === 'system'
      ? systemScheme === 'dark'
        ? 'dark'
        : 'light'
      : preference;

  const isDark = mode === 'dark';
  const colors = getAgrochordColors(mode);
  const shadows = getAgrochordShadows(mode);
  const styles = isDark ? DARK_THEME_STYLES : LIGHT_THEME_STYLES;

  return {
    mode,
    isDark,
    preference,
    colors,
    shadows,
    styles,
    setPreference,
  };
}

type ThemeStyleRecord = Parameters<typeof StyleSheet.create>[0];

export function useThemedStyles<TStyles extends ThemeStyleRecord>(
  factory: (colors: AgrochordThemeColors, mode: ResolvedTheme) => TStyles,
): Readonly<TStyles> {
  const { colors, mode } = useAppTheme();

  return useMemo(
    () => StyleSheet.create(factory(colors, mode)),
    [factory, colors, mode],
  );
}

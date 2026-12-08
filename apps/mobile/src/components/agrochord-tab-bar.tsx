import {
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import { Image } from 'expo-image';
import type { Tabs } from 'expo-router';
import { BarChart3, Home, LayoutGrid, PieChart } from 'lucide-react-native';
import type { ComponentProps } from 'react';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { ASSET_IMAGES } from '@/constants/asset-images';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

type TabBarRenderer = NonNullable<ComponentProps<typeof Tabs>['tabBar']>;
type AgrochordTabBarProps = Parameters<TabBarRenderer>[0] & {
  onOpenPlay: () => void;
  onOpenHub: () => void;
  isHubOpen: boolean;
};

const BAR_BODY_HEIGHT = 70;
const CENTER_BUTTON_SIZE = 58;
const NOTCH_DEPTH = 40;
const NOTCH_SHOULDER_OFFSET = 64;
const NOTCH_CURVE_OFFSET = 42;
const CORNER_RADIUS = 14;
const DEFAULT_WINDOW_WIDTH = 390;

function buildNotchedBarPaths(width: number, totalHeight: number) {
  const centerX = width / 2;
  const leftShoulderX = centerX - NOTCH_SHOULDER_OFFSET;
  const leftCurveX = centerX - NOTCH_CURVE_OFFSET;
  const rightCurveX = centerX + NOTCH_CURVE_OFFSET;
  const rightShoulderX = centerX + NOTCH_SHOULDER_OFFSET;
  const rightCornerStartX = width - CORNER_RADIUS;

  const topStrokePath = [
    `M 0 ${CORNER_RADIUS}`,
    `Q 0 0 ${CORNER_RADIUS} 0`,
    `L ${leftShoulderX} 0`,
    `C ${leftCurveX} 0 ${leftCurveX} ${NOTCH_DEPTH} ${centerX} ${NOTCH_DEPTH}`,
    `C ${rightCurveX} ${NOTCH_DEPTH} ${rightCurveX} 0 ${rightShoulderX} 0`,
    `L ${rightCornerStartX} 0`,
    `Q ${width} 0 ${width} ${CORNER_RADIUS}`,
  ].join(' ');

  const fillPath = `${topStrokePath} L ${width} ${totalHeight} L 0 ${totalHeight} Z`;

  return { topStrokePath, fillPath };
}

function createTabBarStyles(
  colors: AgrochordThemeColors,
  mode: ResolvedTheme,
) {
  const isDark = mode === 'dark';

  return {
    wrapper: {
      position: 'relative' as const,
      backgroundColor: colors.background,
      overflow: 'visible' as const,
    },
    svgBackdrop: {
      position: 'absolute' as const,
      bottom: 0,
      left: 0,
      right: 0,
      boxShadow: isDark
        ? '0 -6px 18px rgba(0, 0, 0, 0.35)'
        : '0 -4px 16px rgba(16, 61, 43, 0.06)',
    },
    safeOverlay: {
      backgroundColor: 'transparent',
      overflow: 'visible' as const,
    },
    barRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      height: BAR_BODY_HEIGHT,
      paddingHorizontal: AGROCHORD_SPACING.xs,
      overflow: 'visible' as const,
    },
    tabButton: {
      flex: 1,
      height: '100%' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: 4,
    },
    tabLabel: {
      fontSize: 11,
      lineHeight: 14,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: colors.textMuted,
    },
    tabLabelActive: {
      color: colors.primary,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
    },
    centerSlot: {
      width: 92,
      height: '100%' as const,
      alignItems: 'center' as const,
      overflow: 'visible' as const,
    },
    centerButton: {
      position: 'absolute' as const,
      top: -(CENTER_BUTTON_SIZE / 2),
      width: CENTER_BUTTON_SIZE,
      height: CENTER_BUTTON_SIZE,
      borderRadius: CENTER_BUTTON_SIZE / 2,
      backgroundColor: colors.brandForest,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      overflow: 'hidden' as const,
      zIndex: 10,
      elevation: 10,
      boxShadow: '0 8px 20px rgba(9, 47, 32, 0.34)',
    },
    centerImage: {
      width: CENTER_BUTTON_SIZE,
      height: CENTER_BUTTON_SIZE,
      borderRadius: CENTER_BUTTON_SIZE / 2,
    },
  };
}

function renderTabIcon(routeName: string, color: string) {
  const iconSize = 21;

  switch (routeName) {
    case 'index':
      return <Home color={color} size={iconSize} />;
    case 'markets':
      return <BarChart3 color={color} size={iconSize} />;
    case 'portfolio':
      return <PieChart color={color} size={iconSize} />;
    default:
      return <Home color={color} size={iconSize} />;
  }
}

export function AgrochordTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  onOpenPlay,
  onOpenHub,
  isHubOpen,
}: AgrochordTabBarProps) {
  const { width: windowWidth } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const tabStyles = useThemedStyles(createTabBarStyles);

  const barWidth = windowWidth > 0 ? windowWidth : DEFAULT_WINDOW_WIDTH;
  const svgHeight = BAR_BODY_HEIGHT + insets.bottom;
  const { topStrokePath, fillPath } = buildNotchedBarPaths(
    barWidth,
    svgHeight,
  );

  const leftRoutes = state.routes.slice(0, 2);
  const rightRoutes = state.routes.slice(2, 3);

  const renderRouteButton = (
    route: AgrochordTabBarProps['state']['routes'][number],
    routeIndex: number,
  ) => {
    const descriptor = descriptors[route.key];
    const isFocused = state.index === routeIndex;
    const labelText = descriptor?.options.title ?? route.name;
    const iconColor = isFocused ? colors.primary : colors.textMuted;

    const handlePress = () => {
      const event = emitter.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });

      if (!isFocused && !event.defaultPrevented) {
        navigateToTab(route.key);
      }
    };

    return (
      <Pressable
        key={route.key}
        onPress={handlePress}
        style={tabStyles.tabButton}
        accessibilityRole="button"
        accessibilityState={{ selected: isFocused }}
        accessibilityLabel={labelText}
      >
        {renderTabIcon(route.name, iconColor)}
        <Text
          style={[
            tabStyles.tabLabel,
            isFocused ? tabStyles.tabLabelActive : null,
          ]}
        >
          {labelText}
        </Text>
      </Pressable>
    );
  };

  return (
    <View style={tabStyles.wrapper}>
      <View style={tabStyles.svgBackdrop} pointerEvents="none">
        <Svg
          width={barWidth}
          height={svgHeight}
          viewBox={`0 0 ${barWidth} ${svgHeight}`}
        >
          <Path d={fillPath} fill={colors.surface} />
          <Path
            d={topStrokePath}
            fill="none"
            stroke={colors.border}
            strokeWidth={1}
          />
        </Svg>
      </View>

      <SafeAreaView edges={['bottom']} style={tabStyles.safeOverlay}>
        <View style={tabStyles.barRow}>
          {leftRoutes.map((route, offset) => renderRouteButton(route, offset))}

          <View style={tabStyles.centerSlot}>
            <Pressable
              onPress={onOpenPlay}
              style={tabStyles.centerButton}
              accessibilityRole="button"
              accessibilityLabel="Open Agrochord Play"
            >
              <Image
                source={ASSET_IMAGES['hub-sprout']}
                style={tabStyles.centerImage}
                contentFit="cover"
              />
            </Pressable>
          </View>

          {rightRoutes.map((route, offset) =>
            renderRouteButton(route, offset + 2),
          )}

          <Pressable
            onPress={onOpenHub}
            style={tabStyles.tabButton}
            accessibilityRole="button"
            accessibilityState={{ selected: isHubOpen }}
            accessibilityLabel="Open Agrochord Hub"
          >
            <LayoutGrid
              color={isHubOpen ? colors.primary : colors.textMuted}
              size={21}
            />
            <Text
              style={[
                tabStyles.tabLabel,
                isHubOpen ? tabStyles.tabLabelActive : null,
              ]}
            >
              Hub
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

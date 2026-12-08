import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import { useRouter } from 'expo-router';
import { X } from 'lucide-react-native';
import { memo, useCallback, useEffect, useRef } from 'react';
import {
  Animated,
  BackHandler,
  Easing,
  Pressable,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HubOrbSvg, type HubSvgIconKey } from '@/components/hub-orb-svg';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

interface HubMenuItem {
  slug: string;
  label: string;
  svgKey: HubSvgIconKey;
  orbIndex: number;
  archOffset?: 'down';
}

interface CenterHubMenuProps {
  visible: boolean;
  onClose: () => void;
}

const TOP_ROW_ITEMS: readonly HubMenuItem[] = [
  {
    slug: 'my-farm',
    label: 'My Farm',
    svgKey: 'my-farm',
    orbIndex: 0,
    archOffset: 'down',
  },
  {
    slug: 'shop',
    label: 'Shop',
    svgKey: 'shop',
    orbIndex: 1,
  },
  {
    slug: 'wallet',
    label: 'Wallet',
    svgKey: 'wallet',
    orbIndex: 2,
    archOffset: 'down',
  },
];

const MIDDLE_ROW_ITEMS: readonly HubMenuItem[] = [
  {
    slug: 'settings',
    label: 'Settings',
    svgKey: 'settings',
    orbIndex: 3,
  },
  {
    slug: 'live-feed',
    label: 'Community',
    svgKey: 'live-feed',
    orbIndex: 4,
  },
];

const BOTTOM_ROW_ITEMS: readonly HubMenuItem[] = [
  {
    slug: 'breeding',
    label: 'Breeding',
    svgKey: 'breeding',
    orbIndex: 5,
  },
  {
    slug: 'price-alerts',
    label: 'Price Alerts',
    svgKey: 'price-alerts',
    orbIndex: 6,
    archOffset: 'down',
  },
  {
    slug: 'b2b-bulk',
    label: 'B2B Bulk',
    svgKey: 'b2b-bulk',
    orbIndex: 7,
  },
];

const ORB_IMAGE_SIZE = 74;

function createHubMenuStyles(
  colors: AgrochordThemeColors,
  mode: ResolvedTheme,
) {
  const isDark = mode === 'dark';

  return {
    overlayRoot: {
      position: 'absolute' as const,
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      zIndex: 100,
      elevation: 100,
      justifyContent: 'flex-end' as const,
      backgroundColor: isDark
        ? 'rgba(0, 0, 0, 0.78)'
        : 'rgba(9, 47, 32, 0.48)',
      paddingHorizontal: AGROCHORD_SPACING.sm,
    },
    backdropDismissArea: {
      flex: 1,
    },
    sheetPanel: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.xl + 4,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      paddingTop: AGROCHORD_SPACING.sm,
      paddingBottom: AGROCHORD_SPACING.lg,
      paddingHorizontal: AGROCHORD_SPACING.md,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.lg,
      boxShadow: '0 -8px 28px rgba(9, 47, 32, 0.24)',
    },
    grabberHandle: {
      width: 48,
      height: 4,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.border,
    },
    rowsWrapper: {
      width: '100%' as const,
      gap: AGROCHORD_SPACING.md,
    },
    threeColumnRow: {
      flexDirection: 'row' as const,
      justifyContent: 'space-around' as const,
      alignItems: 'flex-start' as const,
      paddingTop: AGROCHORD_SPACING.xxs,
    },
    twoColumnRow: {
      flexDirection: 'row' as const,
      justifyContent: 'center' as const,
      alignItems: 'flex-start' as const,
      gap: AGROCHORD_SPACING.xxl + 12,
    },
    orbItemPressable: {
      width: 92,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    orbArchDownOffset: {
      marginTop: AGROCHORD_SPACING.lg,
    },
    orbCircle: {
      width: ORB_IMAGE_SIZE,
      height: ORB_IMAGE_SIZE,
      borderRadius: ORB_IMAGE_SIZE / 2,
      backgroundColor: isDark ? colors.brandForest : '#EAF3E2',
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      overflow: 'hidden' as const,
      borderWidth: 1.5,
      borderColor: isDark ? colors.border : '#CEE0C1',
      boxShadow: isDark
        ? '0 6px 14px rgba(0, 0, 0, 0.32)'
        : '0 6px 14px rgba(16, 61, 43, 0.12)',
    },
    orbLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.xs,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
      textAlign: 'center' as const,
    },
    closeHaloOuter: {
      marginTop: AGROCHORD_SPACING.xs,
      width: 82,
      height: 82,
      borderRadius: 41,
      backgroundColor: isDark ? colors.surfaceSecondary : colors.accentSoft,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      borderWidth: 1,
      borderColor: isDark ? colors.border : colors.surfaceSecondary,
    },
    closeHaloInner: {
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: isDark ? colors.brandDeep : colors.brandForest,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: 2,
      borderWidth: 1,
      borderColor: colors.border,
    },
    closeLabel: {
      fontSize: 11,
      lineHeight: 13,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textOnDarkSurface,
    },
    bottomSafeSpacer: {
      backgroundColor: 'transparent',
    },
  };
}

type HubMenuStyles = ReturnType<typeof createHubMenuStyles>;

interface HubOrbTileProps {
  item: HubMenuItem;
  mode: ResolvedTheme;
  visible: boolean;
  styles: Readonly<HubMenuStyles>;
  onSelect: (slug: string) => void;
}

const HubOrbTile = memo(function HubOrbTile({
  item,
  mode,
  visible,
  styles,
  onSelect,
}: HubOrbTileProps) {
  const entranceScale = useRef(new Animated.Value(0.84)).current;
  const pressScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!visible) {
      entranceScale.setValue(0.84);
      return;
    }

    const popAnimation = Animated.sequence([
      Animated.delay(item.orbIndex * 22),
      Animated.spring(entranceScale, {
        toValue: 1,
        speed: 22,
        bounciness: 8,
        useNativeDriver: true,
      }),
    ]);

    popAnimation.start();
    return () => {
      popAnimation.stop();
    };
  }, [entranceScale, item.orbIndex, visible]);

  const handlePressIn = () => {
    Animated.spring(pressScale, {
      toValue: 0.92,
      speed: 30,
      bounciness: 4,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(pressScale, {
      toValue: 1,
      speed: 24,
      bounciness: 8,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View
      style={[
        item.archOffset === 'down' ? styles.orbArchDownOffset : null,
        { transform: [{ scale: entranceScale }] },
      ]}
    >
      <Pressable
        onPress={() => onSelect(item.slug)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={styles.orbItemPressable}
      >
        <Animated.View
          style={[styles.orbCircle, { transform: [{ scale: pressScale }] }]}
        >
          <HubOrbSvg kind={item.svgKey} size={ORB_IMAGE_SIZE} mode={mode} />
        </Animated.View>
        <Text style={styles.orbLabel} numberOfLines={2}>
          {item.label}
        </Text>
      </Pressable>
    </Animated.View>
  );
});

export function CenterHubMenu({ visible, onClose }: CenterHubMenuProps) {
  const router = useRouter();
  const { colors, mode } = useAppTheme();
  const menuStyles = useThemedStyles(createHubMenuStyles);

  const overlayOpacity = useRef(new Animated.Value(0)).current;
  const sheetTranslateY = useRef(new Animated.Value(36)).current;
  const silentCloseRef = useRef(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (visible) {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      silentCloseRef.current = false;

      Animated.parallel([
        Animated.timing(overlayOpacity, {
          toValue: 1,
          duration: 150,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.spring(sheetTranslateY, {
          toValue: 0,
          speed: 22,
          bounciness: 5,
          useNativeDriver: true,
        }),
      ]).start();
      return;
    }

    if (silentCloseRef.current) {
      silentCloseRef.current = false;
      overlayOpacity.setValue(0);
      sheetTranslateY.setValue(28);
      return;
    }

    Animated.parallel([
      Animated.timing(overlayOpacity, {
        toValue: 0,
        duration: 110,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(sheetTranslateY, {
        toValue: 28,
        duration: 110,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();
  }, [overlayOpacity, sheetTranslateY, visible]);

  useEffect(() => {
    if (!visible) {
      return;
    }

    const backSubscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        onClose();
        return true;
      },
    );

    return () => {
      backSubscription.remove();
    };
  }, [onClose, visible]);

  const handleSelectItem = useCallback(
    (slug: string) => {
      if (slug === 'my-farm') {
        router.push({ pathname: '/land/manage' });
      } else if (slug === 'settings') {
        router.push({ pathname: '/settings' });
      } else if (slug === 'shop') {
        router.push({ pathname: '/shop' });
      } else if (slug === 'wallet') {
        router.push({ pathname: '/wallet' });
      } else if (slug === 'live-feed') {
        router.push({ pathname: '/community' });
      } else {
        router.push({
          pathname: '/hub/[feature]',
          params: { feature: slug },
        });
      }

      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
      }
      silentCloseRef.current = true;
      closeTimerRef.current = setTimeout(() => {
        closeTimerRef.current = null;
        onClose();
      }, 220);
    },
    [onClose, router],
  );

  return (
    <Animated.View
      pointerEvents={visible ? 'auto' : 'none'}
      accessibilityElementsHidden={!visible}
      importantForAccessibility={visible ? 'yes' : 'no-hide-descendants'}
      style={[menuStyles.overlayRoot, { opacity: overlayOpacity }]}
    >
      <Pressable
        onPress={onClose}
        style={menuStyles.backdropDismissArea}
        accessibilityLabel="Close hub menu"
      />

      <Animated.View style={{ transform: [{ translateY: sheetTranslateY }] }}>
        <SafeAreaView edges={['bottom']} style={menuStyles.bottomSafeSpacer}>
          <View style={menuStyles.sheetPanel}>
            <View style={menuStyles.grabberHandle} />

            <View style={menuStyles.rowsWrapper}>
              <View style={menuStyles.threeColumnRow}>
                {TOP_ROW_ITEMS.map((item) => (
                  <HubOrbTile
                    key={item.slug}
                    item={item}
                    mode={mode}
                    visible={visible}
                    styles={menuStyles}
                    onSelect={handleSelectItem}
                  />
                ))}
              </View>

              <View style={menuStyles.twoColumnRow}>
                {MIDDLE_ROW_ITEMS.map((item) => (
                  <HubOrbTile
                    key={item.slug}
                    item={item}
                    mode={mode}
                    visible={visible}
                    styles={menuStyles}
                    onSelect={handleSelectItem}
                  />
                ))}
              </View>

              <View style={menuStyles.threeColumnRow}>
                {BOTTOM_ROW_ITEMS.map((item) => (
                  <HubOrbTile
                    key={item.slug}
                    item={item}
                    mode={mode}
                    visible={visible}
                    styles={menuStyles}
                    onSelect={handleSelectItem}
                  />
                ))}
              </View>
            </View>

            <Pressable
              onPress={onClose}
              style={menuStyles.closeHaloOuter}
              accessibilityLabel="Close menu"
            >
              <View style={menuStyles.closeHaloInner}>
                <X color={colors.textOnDarkSurface} size={20} strokeWidth={2.4} />
                <Text style={menuStyles.closeLabel}>Close</Text>
              </View>
            </Pressable>
          </View>
        </SafeAreaView>
      </Animated.View>
    </Animated.View>
  );
}

import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { X } from 'lucide-react-native';
import { Modal, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HubOrbSvg, type HubSvgIconKey } from '@/components/hub-orb-svg';
import { ASSET_IMAGES, type AssetImageKey } from '@/constants/asset-images';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

interface HubMenuItem {
  slug: string;
  label: string;
  imageKey?: AssetImageKey;
  svgKey?: HubSvgIconKey;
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
    imageKey: 'hub-my-farm',
    archOffset: 'down',
  },
  {
    slug: 'tuesday-live',
    label: 'Tuesday Live',
    imageKey: 'hub-tuesday-live',
  },
  {
    slug: 'wallet',
    label: 'Wallet',
    imageKey: 'hub-wallet',
    archOffset: 'down',
  },
];

const MIDDLE_ROW_ITEMS: readonly HubMenuItem[] = [
  {
    slug: 'land-plans',
    label: 'Land Plans',
    svgKey: 'land-plans',
  },
  {
    slug: 'live-feed',
    label: 'Live Feed',
    imageKey: 'hub-live-feed',
  },
];

const BOTTOM_ROW_ITEMS: readonly HubMenuItem[] = [
  {
    slug: 'breeding',
    label: 'Breeding',
    imageKey: 'hub-breeding',
  },
  {
    slug: 'price-alerts',
    label: 'Price Alerts',
    imageKey: 'hub-price-alerts',
    archOffset: 'down',
  },
  {
    slug: 'b2b-bulk',
    label: 'B2B Bulk',
    svgKey: 'b2b-bulk',
  },
];

const ORB_IMAGE_SIZE = 74;

function createHubMenuStyles(
  colors: AgrochordThemeColors,
  mode: ResolvedTheme,
) {
  const isDark = mode === 'dark';

  return {
    overlay: {
      flex: 1,
      justifyContent: 'flex-end' as const,
      backgroundColor: isDark
        ? 'rgba(0, 0, 0, 0.78)'
        : 'rgba(9, 47, 32, 0.58)',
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
      backgroundColor: colors.brandForest,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      overflow: 'hidden' as const,
      borderWidth: 1.5,
      borderColor: isDark ? colors.border : colors.surfaceSecondary,
      boxShadow: '0 6px 14px rgba(9, 47, 32, 0.2)',
    },
    orbImage: {
      width: ORB_IMAGE_SIZE,
      height: ORB_IMAGE_SIZE,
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

export function CenterHubMenu({ visible, onClose }: CenterHubMenuProps) {
  const router = useRouter();
  const { colors } = useAppTheme();
  const menuStyles = useThemedStyles(createHubMenuStyles);

  const handleSelectItem = (slug: string) => {
    onClose();
    router.push({
      pathname: '/hub/[feature]',
      params: { feature: slug },
    });
  };

  const renderOrbItem = (item: HubMenuItem) => (
    <Pressable
      key={item.slug}
      onPress={() => handleSelectItem(item.slug)}
      style={[
        menuStyles.orbItemPressable,
        item.archOffset === 'down' ? menuStyles.orbArchDownOffset : null,
      ]}
    >
      <View style={menuStyles.orbCircle}>
        {item.imageKey ? (
          <Image
            source={ASSET_IMAGES[item.imageKey]}
            style={menuStyles.orbImage}
            contentFit="cover"
          />
        ) : item.svgKey ? (
          <HubOrbSvg kind={item.svgKey} size={ORB_IMAGE_SIZE} />
        ) : null}
      </View>
      <Text style={menuStyles.orbLabel} numberOfLines={2}>
        {item.label}
      </Text>
    </Pressable>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={menuStyles.overlay}>
        <Pressable
          onPress={onClose}
          style={menuStyles.backdropDismissArea}
          accessibilityLabel="Close hub menu"
        />

        <SafeAreaView edges={['bottom']} style={menuStyles.bottomSafeSpacer}>
          <View style={menuStyles.sheetPanel}>
            <View style={menuStyles.grabberHandle} />

            <View style={menuStyles.rowsWrapper}>
              <View style={menuStyles.threeColumnRow}>
                {TOP_ROW_ITEMS.map(renderOrbItem)}
              </View>

              <View style={menuStyles.twoColumnRow}>
                {MIDDLE_ROW_ITEMS.map(renderOrbItem)}
              </View>

              <View style={menuStyles.threeColumnRow}>
                {BOTTOM_ROW_ITEMS.map(renderOrbItem)}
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
      </View>
    </Modal>
  );
}

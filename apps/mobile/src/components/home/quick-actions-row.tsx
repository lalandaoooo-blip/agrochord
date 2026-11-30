import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { useRouter } from 'expo-router';
import { BarChart2, ShoppingCart, Sprout, Wallet } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

type QuickActionKind = 'buy' | 'markets' | 'deposit' | 'land';

interface QuickActionTile {
  kind: QuickActionKind;
  label: string;
}

const QUICK_ACTIONS: readonly QuickActionTile[] = [
  { kind: 'buy', label: 'Buy\nAssets' },
  { kind: 'markets', label: 'Explore\nMarkets' },
  { kind: 'deposit', label: 'Deposit\nFunds' },
  { kind: 'land', label: 'Subscribe\nLand' },
];

function createQuickActionStyles(colors: AgrochordThemeColors) {
  return {
    row: {
      flexDirection: 'row' as const,
      gap: AGROCHORD_SPACING.sm - 2,
    },
    tile: {
      flex: 1,
      backgroundColor: colors.surfaceSecondary,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      paddingVertical: AGROCHORD_SPACING.sm + 2,
      paddingHorizontal: AGROCHORD_SPACING.xxs,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    tileLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 15,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
      textAlign: 'center' as const,
    },
  };
}

function renderActionIcon(kind: QuickActionKind, iconColor: string) {
  const iconSize = 21;

  switch (kind) {
    case 'buy':
      return <ShoppingCart color={iconColor} size={iconSize} />;
    case 'markets':
      return <BarChart2 color={iconColor} size={iconSize} />;
    case 'deposit':
      return <Wallet color={iconColor} size={iconSize} />;
    case 'land':
      return <Sprout color={iconColor} size={iconSize} />;
  }
}

export function QuickActionsRow() {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const actionStyles = useThemedStyles(createQuickActionStyles);
  const iconColor = isDark ? colors.accent : colors.brandForest;

  const handlePress = (kind: QuickActionKind) => {
    switch (kind) {
      case 'buy':
        router.push({
          pathname: '/hub/[feature]',
          params: { feature: 'buy-assets' },
        });
        break;
      case 'markets':
        router.navigate('/markets');
        break;
      case 'deposit':
        router.push({
          pathname: '/hub/[feature]',
          params: { feature: 'wallet' },
        });
        break;
      case 'land':
        router.push({
          pathname: '/hub/[feature]',
          params: { feature: 'land-plans' },
        });
        break;
    }
  };

  return (
    <View style={actionStyles.row}>
      {QUICK_ACTIONS.map((action) => (
        <Pressable
          key={action.kind}
          onPress={() => handlePress(action.kind)}
          style={actionStyles.tile}
        >
          {renderActionIcon(action.kind, iconColor)}
          <Text style={actionStyles.tileLabel}>{action.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

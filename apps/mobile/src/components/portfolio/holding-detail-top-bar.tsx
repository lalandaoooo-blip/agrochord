import {
  AGROCHORD_PALETTE,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { ArrowLeft, MoreHorizontal } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemedStyles } from '@/hooks/use-app-theme';

interface HoldingDetailTopBarProps {
  onPressBack: () => void;
}

function createHoldingTopBarStyles(colors: AgrochordThemeColors) {
  return {
    stickySafeArea: {
      backgroundColor: colors.brandForest,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingBottom: AGROCHORD_SPACING.sm,
      zIndex: 10,
    },
    row: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      paddingTop: AGROCHORD_SPACING.xs,
    },
    iconButton: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    title: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.lg,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: AGROCHORD_PALETTE.white,
    },
  };
}

export function HoldingDetailTopBar({
  onPressBack,
}: HoldingDetailTopBarProps) {
  const barStyles = useThemedStyles(createHoldingTopBarStyles);

  return (
    <SafeAreaView edges={['top']} style={barStyles.stickySafeArea}>
      <View style={barStyles.row}>
        <Pressable
          onPress={onPressBack}
          style={barStyles.iconButton}
          accessibilityLabel="Go back"
        >
          <ArrowLeft color={AGROCHORD_PALETTE.white} size={22} />
        </Pressable>

        <Text style={barStyles.title}>Holding Details</Text>

        <Pressable
          onPress={() => {}}
          style={barStyles.iconButton}
          accessibilityLabel="Holding options"
        >
          <MoreHorizontal color={AGROCHORD_PALETTE.white} size={22} />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { formatNaira, type PriceAuditEntry } from '@agrochord/types';
import { ArrowRight } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

interface AssetAuditTrailPanelProps {
  entries: readonly PriceAuditEntry[];
}

function createAuditStyles(colors: AgrochordThemeColors) {
  return {
    container: {
      gap: AGROCHORD_SPACING.sm,
    },
    banner: {
      backgroundColor: colors.surfaceSecondary,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.sm + 2,
    },
    bannerText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 17,
      color: colors.textSecondary,
    },
    entryCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: 4,
    },
    topRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    timestampText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: colors.textMuted,
    },
    priceChangeRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 4,
    },
    priceChangeText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.success,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    reasonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 19,
      color: colors.textPrimary,
    },
  };
}

export function AssetAuditTrailPanel({ entries }: AssetAuditTrailPanelProps) {
  const { colors } = useAppTheme();
  const auditStyles = useThemedStyles(createAuditStyles);

  return (
    <View style={auditStyles.container}>
      <View style={auditStyles.banner}>
        <Text style={auditStyles.bannerText}>
          Market prices update every 4 hours from AFEX (40%), NCX (25%),
          Agrochord internal sales (25%), and Analyst Desk (10%). Every change
          is logged here.
        </Text>
      </View>

      {entries.map((entry) => (
        <View key={entry.id} style={auditStyles.entryCard}>
          <View style={auditStyles.topRow}>
            <Text style={auditStyles.timestampText}>
              {entry.timestampLabel}
            </Text>
            <View style={auditStyles.priceChangeRow}>
              <Text style={auditStyles.priceChangeText}>
                {formatNaira(entry.previousPriceKobo).replace('.00', '')}
              </Text>
              <ArrowRight color={colors.success} size={13} strokeWidth={2.4} />
              <Text style={auditStyles.priceChangeText}>
                {formatNaira(entry.updatedPriceKobo).replace('.00', '')}
              </Text>
            </View>
          </View>
          <Text style={auditStyles.reasonText}>{entry.reason}</Text>
        </View>
      ))}
    </View>
  );
}

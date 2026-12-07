import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { formatNaira, type PriceAuditEntry } from '@agrochord/types';
import { ArrowRight, CheckCircle2, FileSearch, X } from 'lucide-react-native';
import { useState } from 'react';
import { Modal, Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

interface AssetAuditTrailPanelProps {
  assetName: string;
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
    requestAuditButton: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
      backgroundColor: colors.surfaceSecondary,
      borderRadius: AGROCHORD_RADII.pill,
      borderWidth: 1,
      borderColor: colors.border,
      paddingVertical: AGROCHORD_SPACING.sm + 2,
      marginTop: AGROCHORD_SPACING.xs,
    },
    requestAuditText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.primary,
    },
    submittedBanner: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
      backgroundColor: colors.successSoft,
      borderRadius: AGROCHORD_RADII.md,
      padding: AGROCHORD_SPACING.sm + 2,
    },
    submittedText: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 17,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.success,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.48)',
      justifyContent: 'flex-end' as const,
    },
    modalCard: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.sm + 2,
    },
    modalHeader: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
    },
    modalTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    modalSubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 20,
      color: colors.textSecondary,
    },
    modalInput: {
      minHeight: 88,
      borderRadius: AGROCHORD_RADII.md,
      backgroundColor: colors.surfaceSecondary,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.sm + 2,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      color: colors.textPrimary,
      textAlignVertical: 'top' as const,
    },
    modalSubmitBtn: {
      backgroundColor: colors.primary,
      borderRadius: AGROCHORD_RADII.pill,
      paddingVertical: AGROCHORD_SPACING.sm + 4,
      alignItems: 'center' as const,
    },
    modalSubmitText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
  };
}

export function AssetAuditTrailPanel({
  assetName,
  entries,
}: AssetAuditTrailPanelProps) {
  const { colors } = useAppTheme();
  const auditStyles = useThemedStyles(createAuditStyles);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [auditNote, setAuditNote] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmitRequest = () => {
    setSubmittedRef('#AUD-2026-409');
    setIsModalOpen(false);
    setAuditNote('');
  };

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

      {submittedRef ? (
        <View style={auditStyles.submittedBanner}>
          <CheckCircle2 color={colors.success} size={18} />
          <Text style={auditStyles.submittedText}>
            Audit request {submittedRef} logged for {assetName}. Price Desk will
            send the full source breakdown.
          </Text>
        </View>
      ) : null}

      <Pressable
        onPress={() => setIsModalOpen(true)}
        style={auditStyles.requestAuditButton}
      >
        <FileSearch color={colors.primary} size={17} />
        <Text style={auditStyles.requestAuditText}>
          Request Full Price Audit
        </Text>
      </Pressable>

      <Modal
        visible={isModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setIsModalOpen(false)}
      >
        <View style={auditStyles.modalOverlay}>
          <SafeAreaView edges={['bottom']} style={auditStyles.modalCard}>
            <View style={auditStyles.modalHeader}>
              <Text style={auditStyles.modalTitle}>Request Price Audit</Text>
              <Pressable onPress={() => setIsModalOpen(false)}>
                <X color={colors.textPrimary} size={20} />
              </Pressable>
            </View>

            <Text style={auditStyles.modalSubtitle}>
              Ask our Price Desk for the full source weighting log and analyst
              notes for {assetName}.
            </Text>

            <TextInput
              value={auditNote}
              onChangeText={setAuditNote}
              multiline
              placeholder="Optional note or date range you want reviewed..."
              placeholderTextColor={colors.textMuted}
              style={auditStyles.modalInput}
            />

            <Pressable
              onPress={handleSubmitRequest}
              style={auditStyles.modalSubmitBtn}
            >
              <Text style={auditStyles.modalSubmitText}>Submit Request</Text>
            </Pressable>
          </SafeAreaView>
        </View>
      </Modal>
    </View>
  );
}

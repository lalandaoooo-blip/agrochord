import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import type {
  MarketAssetSubcategory,
  MarketRiskLevel,
  MarketSortOption,
} from '@agrochord/types';
import { Check, X } from 'lucide-react-native';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import {
  MARKET_RISK_OPTIONS,
  type MarketSubcategoryOption,
} from '@/hooks/use-markets';

interface MarketFilterSheetProps {
  visible: boolean;
  onClose: () => void;
  availableSubcategories: readonly MarketSubcategoryOption[];
  selectedSubcategory: MarketAssetSubcategory | null;
  onSelectSubcategory: (subcategory: MarketAssetSubcategory | null) => void;
  selectedRiskLevel: MarketRiskLevel | null;
  onSelectRiskLevel: (riskLevel: MarketRiskLevel | null) => void;
  sortOption: MarketSortOption;
  onSelectSortOption: (option: MarketSortOption) => void;
  activeFilterCount: number;
  onResetAll: () => void;
  resultCount: number;
}

interface SortChoiceItem {
  value: MarketSortOption;
  label: string;
}

export const MARKET_SORT_CHOICES: readonly SortChoiceItem[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'change_desc', label: 'Top Gainers' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
];

function createFilterSheetStyles(colors: AgrochordThemeColors) {
  return {
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.45)',
      justifyContent: 'flex-end' as const,
    },
    backdropPressArea: {
      flex: 1,
    },
    sheetCard: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      maxHeight: '82%' as const,
      paddingTop: AGROCHORD_SPACING.sm,
    },
    handleBar: {
      width: 40,
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.border,
      alignSelf: 'center' as const,
      marginBottom: AGROCHORD_SPACING.sm,
    },
    headerRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingBottom: AGROCHORD_SPACING.sm,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    headerTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg,
      lineHeight: AGROCHORD_TYPOGRAPHY.lineHeights.lg,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    headerActions: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    resetText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.primary,
    },
    closeButton: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    scrollBody: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.md,
      paddingBottom: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.lg,
    },
    sectionBlock: {
      gap: AGROCHORD_SPACING.sm,
    },
    sectionTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textSecondary,
      textTransform: 'uppercase' as const,
      letterSpacing: 0.6,
    },
    chipWrap: {
      flexDirection: 'row' as const,
      flexWrap: 'wrap' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    chipButton: {
      paddingHorizontal: AGROCHORD_SPACING.sm + 4,
      paddingVertical: AGROCHORD_SPACING.xs + 2,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.surfaceSecondary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    chipButtonActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    chipLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    chipLabelActive: {
      color: colors.textOnPrimary,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
    },
    sortList: {
      gap: AGROCHORD_SPACING.xs,
    },
    sortOptionRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingVertical: AGROCHORD_SPACING.sm + 2,
      borderRadius: AGROCHORD_RADII.md,
      borderCurve: 'continuous' as const,
      backgroundColor: colors.surfaceSecondary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    sortOptionRowActive: {
      borderColor: colors.primary,
    },
    sortOptionLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: colors.textPrimary,
    },
    sortOptionLabelActive: {
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.primary,
    },
    footerSafeArea: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.sm,
      paddingBottom: AGROCHORD_SPACING.sm,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    applyButton: {
      backgroundColor: colors.primary,
      borderRadius: AGROCHORD_RADII.pill,
      paddingVertical: AGROCHORD_SPACING.sm + 4,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    applyButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
  };
}

export function MarketFilterSheet({
  visible,
  onClose,
  availableSubcategories,
  selectedSubcategory,
  onSelectSubcategory,
  selectedRiskLevel,
  onSelectRiskLevel,
  sortOption,
  onSelectSortOption,
  activeFilterCount,
  onResetAll,
  resultCount,
}: MarketFilterSheetProps) {
  const { colors } = useAppTheme();
  const sheetStyles = useThemedStyles(createFilterSheetStyles);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={sheetStyles.overlay}>
        <Pressable style={sheetStyles.backdropPressArea} onPress={onClose} />

        <View style={sheetStyles.sheetCard}>
          <View style={sheetStyles.handleBar} />

          <View style={sheetStyles.headerRow}>
            <Text style={sheetStyles.headerTitle}>Filter & Sort</Text>

            <View style={sheetStyles.headerActions}>
              {activeFilterCount > 0 ? (
                <Pressable onPress={onResetAll}>
                  <Text style={sheetStyles.resetText}>Reset</Text>
                </Pressable>
              ) : null}

              <Pressable
                onPress={onClose}
                style={sheetStyles.closeButton}
                accessibilityLabel="Close filter sheet"
              >
                <X color={colors.textPrimary} size={18} />
              </Pressable>
            </View>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={sheetStyles.scrollBody}
          >
            {availableSubcategories.length > 0 ? (
              <View style={sheetStyles.sectionBlock}>
                <Text style={sheetStyles.sectionTitle}>Subcategory</Text>

                <View style={sheetStyles.chipWrap}>
                  <Pressable
                    onPress={() => onSelectSubcategory(null)}
                    style={[
                      sheetStyles.chipButton,
                      selectedSubcategory === null
                        ? sheetStyles.chipButtonActive
                        : null,
                    ]}
                  >
                    <Text
                      style={[
                        sheetStyles.chipLabel,
                        selectedSubcategory === null
                          ? sheetStyles.chipLabelActive
                          : null,
                      ]}
                    >
                      All
                    </Text>
                  </Pressable>

                  {availableSubcategories.map((entry) => {
                    const isActive =
                      selectedSubcategory === entry.subcategory;
                    return (
                      <Pressable
                        key={entry.subcategory}
                        onPress={() => onSelectSubcategory(entry.subcategory)}
                        style={[
                          sheetStyles.chipButton,
                          isActive ? sheetStyles.chipButtonActive : null,
                        ]}
                      >
                        <Text
                          style={[
                            sheetStyles.chipLabel,
                            isActive ? sheetStyles.chipLabelActive : null,
                          ]}
                        >
                          {entry.subcategory} ({entry.count})
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : null}

            <View style={sheetStyles.sectionBlock}>
              <Text style={sheetStyles.sectionTitle}>Risk Level</Text>

              <View style={sheetStyles.chipWrap}>
                <Pressable
                  onPress={() => onSelectRiskLevel(null)}
                  style={[
                    sheetStyles.chipButton,
                    selectedRiskLevel === null
                      ? sheetStyles.chipButtonActive
                      : null,
                  ]}
                >
                  <Text
                    style={[
                      sheetStyles.chipLabel,
                      selectedRiskLevel === null
                        ? sheetStyles.chipLabelActive
                        : null,
                    ]}
                  >
                    All
                  </Text>
                </Pressable>

                {MARKET_RISK_OPTIONS.map((riskOption) => {
                  const isActive = selectedRiskLevel === riskOption;
                  return (
                    <Pressable
                      key={riskOption}
                      onPress={() => onSelectRiskLevel(riskOption)}
                      style={[
                        sheetStyles.chipButton,
                        isActive ? sheetStyles.chipButtonActive : null,
                      ]}
                    >
                      <Text
                        style={[
                          sheetStyles.chipLabel,
                          isActive ? sheetStyles.chipLabelActive : null,
                        ]}
                      >
                        {riskOption}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={sheetStyles.sectionBlock}>
              <Text style={sheetStyles.sectionTitle}>Sort By</Text>

              <View style={sheetStyles.sortList}>
                {MARKET_SORT_CHOICES.map((choice) => {
                  const isActive = sortOption === choice.value;
                  return (
                    <Pressable
                      key={choice.value}
                      onPress={() => onSelectSortOption(choice.value)}
                      style={[
                        sheetStyles.sortOptionRow,
                        isActive ? sheetStyles.sortOptionRowActive : null,
                      ]}
                    >
                      <Text
                        style={[
                          sheetStyles.sortOptionLabel,
                          isActive ? sheetStyles.sortOptionLabelActive : null,
                        ]}
                      >
                        {choice.label}
                      </Text>

                      {isActive ? (
                        <Check color={colors.primary} size={18} />
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </ScrollView>

          <SafeAreaView edges={['bottom']} style={sheetStyles.footerSafeArea}>
            <Pressable onPress={onClose} style={sheetStyles.applyButton}>
              <Text style={sheetStyles.applyButtonText}>
                Show {resultCount} {resultCount === 1 ? 'Asset' : 'Assets'}
              </Text>
            </Pressable>
          </SafeAreaView>
        </View>
      </View>
    </Modal>
  );
}

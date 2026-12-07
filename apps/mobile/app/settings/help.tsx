import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import type { SupportIssueCategory } from '@agrochord/types';
import {
  ChevronDown,
  ChevronUp,
  CircleAlert,
  CircleCheck,
  CircleHelp,
  Clock,
  Headphones,
  Mail,
  MessageSquare,
  Phone,
  X,
} from 'lucide-react-native';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SettingsHeader } from '@/components/settings/settings-header';
import { SettingsHeroBadge } from '@/components/settings/settings-hero-badge';
import { SettingsRow } from '@/components/settings/settings-row';
import {
  SETTINGS_FAQ_ITEMS,
  SUPPORT_ISSUE_CATEGORIES,
} from '@/data/settings-data';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

type HelpModalKind = 'faqs' | 'contact' | 'report' | null;

function createHelpStyles(
  colors: AgrochordThemeColors,
  mode: ResolvedTheme,
) {
  const isDark = mode === 'dark';

  return {
    screenContainer: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollContent: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xs,
      paddingBottom: AGROCHORD_SPACING.xxl,
      gap: AGROCHORD_SPACING.md,
    },
    submittedBanner: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      backgroundColor: colors.successSoft,
      borderRadius: AGROCHORD_RADII.lg,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingVertical: AGROCHORD_SPACING.sm,
      gap: AGROCHORD_SPACING.xs + 2,
    },
    submittedText: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 19,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.success,
    },
    groupCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg + 2,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: 'hidden' as const,
    },
    hoursBox: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      backgroundColor: isDark ? colors.surface : colors.surfaceElevated,
      borderRadius: AGROCHORD_RADII.lg,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: isDark ? colors.border : '#D2E1C6',
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingVertical: AGROCHORD_SPACING.sm + 2,
      gap: AGROCHORD_SPACING.sm,
    },
    hoursText: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 20,
      color: colors.textPrimary,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(9, 20, 14, 0.56)',
      justifyContent: 'flex-end' as const,
    },
    modalSheet: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: AGROCHORD_RADII.xl,
      borderTopRightRadius: AGROCHORD_RADII.xl,
      borderTopWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.lg,
      paddingBottom: AGROCHORD_SPACING.xxl,
      maxHeight: '84%' as const,
      gap: AGROCHORD_SPACING.md,
    },
    modalHeader: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
    },
    modalTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg + 1,
      lineHeight: 26,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    faqScroll: {
      maxHeight: 420,
    },
    faqList: {
      gap: AGROCHORD_SPACING.xs + 2,
    },
    faqCard: {
      backgroundColor: isDark ? colors.surfaceSecondary : colors.background,
      borderRadius: AGROCHORD_RADII.md,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.sm + 2,
      gap: AGROCHORD_SPACING.xs,
    },
    faqHeader: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    faqQuestion: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    faqAnswer: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 20,
      color: colors.textSecondary,
    },
    contactCard: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      backgroundColor: isDark ? colors.surfaceSecondary : colors.background,
      borderRadius: AGROCHORD_RADII.md,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.sm,
    },
    contactTextGroup: {
      flex: 1,
      gap: 2,
    },
    contactLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 17,
      color: colors.textSecondary,
    },
    contactValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    chipWrap: {
      flexDirection: 'row' as const,
      flexWrap: 'wrap' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    chipPill: {
      paddingHorizontal: AGROCHORD_SPACING.sm + 2,
      paddingVertical: AGROCHORD_SPACING.xs,
      borderRadius: AGROCHORD_RADII.pill,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: isDark ? colors.surfaceSecondary : colors.background,
    },
    chipPillActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    chipText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: colors.textPrimary,
    },
    chipTextActive: {
      color: colors.textOnPrimary,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
    },
    issueInput: {
      minHeight: 108,
      borderRadius: AGROCHORD_RADII.md,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: isDark ? colors.surfaceSecondary : colors.background,
      padding: AGROCHORD_SPACING.sm + 2,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 21,
      color: colors.textPrimary,
      textAlignVertical: 'top' as const,
    },
    errorText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 18,
      color: colors.error,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
    },
    primaryButton: {
      height: 52,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    primaryButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
  };
}

export default function HelpAndSupportScreen() {
  const { colors, isDark } = useAppTheme();
  const styles = useThemedStyles(createHelpStyles);

  const [activeModal, setActiveModal] = useState<HelpModalKind>(null);
  const [expandedFaqId, setExpandedFaqId] = useState<string>(
    SETTINGS_FAQ_ITEMS[0]?.id ?? 'faq-bulk-orders',
  );
  const [selectedCategory, setSelectedCategory] =
    useState<SupportIssueCategory>('Wallet & Payouts');
  const [issueDetails, setIssueDetails] = useState('');
  const [reportError, setReportError] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);

  const closeModal = () => {
    setActiveModal(null);
    setReportError('');
  };

  const handleSubmitReport = () => {
    if (issueDetails.trim().length < 10) {
      setReportError('Please describe the issue in at least 10 characters.');
      return;
    }
    setReportError('');
    setIssueDetails('');
    setActiveModal(null);
    setSubmittedNotice(
      `Report logged under ${selectedCategory}. Our team will reply via email.`,
    );
  };

  return (
    <View style={styles.screenContainer}>
      <SettingsHeader title="Help and Support" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <SettingsHeroBadge
          icon={
            <Headphones
              color={isDark ? colors.primary : colors.textPrimary}
              size={30}
              strokeWidth={2}
            />
          }
          title="How can we help?"
          subtitle="Find answers or get in touch."
        />

        {submittedNotice ? (
          <View style={styles.submittedBanner}>
            <CircleCheck color={colors.success} size={18} strokeWidth={2.2} />
            <Text style={styles.submittedText}>{submittedNotice}</Text>
          </View>
        ) : null}

        <View style={styles.groupCard}>
          <SettingsRow
            icon={
              <CircleHelp
                color={isDark ? colors.primary : colors.textPrimary}
                size={19}
                strokeWidth={2}
              />
            }
            title="FAQs"
            subtitle="Quick answers to common questions"
            showDivider
            onPress={() => setActiveModal('faqs')}
          />

          <SettingsRow
            icon={
              <MessageSquare
                color={isDark ? colors.primary : colors.textPrimary}
                size={19}
                strokeWidth={2}
              />
            }
            title="Contact Support"
            subtitle="Talk to our support team"
            showDivider
            onPress={() => setActiveModal('contact')}
          />

          <SettingsRow
            icon={
              <CircleAlert
                color={isDark ? colors.primary : colors.textPrimary}
                size={19}
                strokeWidth={2}
              />
            }
            title="Report a Problem"
            subtitle="Let us know about an issue"
            onPress={() => setActiveModal('report')}
          />
        </View>

        <View style={styles.hoursBox}>
          <Clock color={colors.textPrimary} size={19} strokeWidth={2} />
          <Text style={styles.hoursText}>
            Our support team is available Mon – Fri, 9am – 6pm (WAT).
          </Text>
        </View>
      </ScrollView>

      <Modal
        visible={activeModal !== null}
        transparent
        animationType="slide"
        onRequestClose={closeModal}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {activeModal === 'faqs'
                  ? 'Frequently Asked Questions'
                  : activeModal === 'contact'
                    ? 'Contact Support'
                    : 'Report a Problem'}
              </Text>
              <Pressable
                onPress={closeModal}
                hitSlop={8}
                accessibilityLabel="Close dialog"
              >
                <X color={colors.textSecondary} size={22} />
              </Pressable>
            </View>

            {activeModal === 'faqs' ? (
              <>
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  style={styles.faqScroll}
                  contentContainerStyle={styles.faqList}
                >
                  {SETTINGS_FAQ_ITEMS.map((faqItem) => {
                    const isExpanded = expandedFaqId === faqItem.id;
                    return (
                      <Pressable
                        key={faqItem.id}
                        onPress={() =>
                          setExpandedFaqId(isExpanded ? '' : faqItem.id)
                        }
                        style={styles.faqCard}
                      >
                        <View style={styles.faqHeader}>
                          <Text style={styles.faqQuestion}>
                            {faqItem.question}
                          </Text>
                          {isExpanded ? (
                            <ChevronUp color={colors.textSecondary} size={18} />
                          ) : (
                            <ChevronDown
                              color={colors.textSecondary}
                              size={18}
                            />
                          )}
                        </View>
                        {isExpanded ? (
                          <Text style={styles.faqAnswer}>{faqItem.answer}</Text>
                        ) : null}
                      </Pressable>
                    );
                  })}
                </ScrollView>
                <Pressable onPress={closeModal} style={styles.primaryButton}>
                  <Text style={styles.primaryButtonText}>Close</Text>
                </Pressable>
              </>
            ) : null}

            {activeModal === 'contact' ? (
              <>
                <Pressable
                  onPress={() =>
                    void Linking.openURL('mailto:support@agrochord.com')
                  }
                  style={styles.contactCard}
                >
                  <Mail color={colors.success} size={20} />
                  <View style={styles.contactTextGroup}>
                    <Text style={styles.contactLabel}>Email support</Text>
                    <Text style={styles.contactValue}>
                      support@agrochord.com
                    </Text>
                  </View>
                </Pressable>

                <Pressable
                  onPress={() => void Linking.openURL('tel:+2348002476246')}
                  style={styles.contactCard}
                >
                  <Phone color={colors.success} size={20} />
                  <View style={styles.contactTextGroup}>
                    <Text style={styles.contactLabel}>Toll-free helpline</Text>
                    <Text style={styles.contactValue}>
                      +234 800 247 6246
                    </Text>
                  </View>
                </Pressable>

                <Pressable onPress={closeModal} style={styles.primaryButton}>
                  <Text style={styles.primaryButtonText}>Done</Text>
                </Pressable>
              </>
            ) : null}

            {activeModal === 'report' ? (
              <>
                <View style={styles.chipWrap}>
                  {SUPPORT_ISSUE_CATEGORIES.map((category) => {
                    const selected = category === selectedCategory;
                    return (
                      <Pressable
                        key={category}
                        onPress={() => setSelectedCategory(category)}
                        style={[
                          styles.chipPill,
                          selected ? styles.chipPillActive : null,
                        ]}
                      >
                        <Text
                          style={[
                            styles.chipText,
                            selected ? styles.chipTextActive : null,
                          ]}
                        >
                          {category}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <TextInput
                  value={issueDetails}
                  onChangeText={setIssueDetails}
                  multiline
                  placeholder="Describe what happened and include any order or transaction reference..."
                  placeholderTextColor={colors.textMuted}
                  style={styles.issueInput}
                />

                {reportError ? (
                  <Text style={styles.errorText}>{reportError}</Text>
                ) : null}

                <Pressable
                  onPress={handleSubmitReport}
                  style={styles.primaryButton}
                >
                  <Text style={styles.primaryButtonText}>Submit Report</Text>
                </Pressable>
              </>
            ) : null}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

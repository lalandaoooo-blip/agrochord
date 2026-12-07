import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import type { CommunityAuthor } from '@agrochord/types';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ChevronDown,
  CircleCheck,
  Heart,
  Share2,
  Star,
  X,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthorBadge } from '@/components/community/author-badge';
import { CommunityAvatar } from '@/components/community/community-avatar';
import { CommunityHeader } from '@/components/community/community-header';
import { LinkedAssetCard } from '@/components/community/linked-asset-card';
import { CURRENT_MEMBER_ID } from '@/data/community-seed';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import {
  resolveMemberRole,
  useCommunityStore,
} from '@/stores/use-community-store';
import { useSettingsStore } from '@/stores/use-settings-store';

type AnswerSortMode = 'best' | 'recent';

function createQuestionStyles(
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
      paddingBottom: AGROCHORD_SPACING.lg,
      gap: AGROCHORD_SPACING.md,
    },
    questionCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg + 2,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.sm + 2,
    },
    authorRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    authorLeft: {
      flex: 1,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    authorMeta: {
      flex: 1,
      gap: 2,
    },
    authorNameRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 5,
    },
    authorName: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 21,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    authorTime: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 17,
      color: colors.textSecondary,
    },
    followButton: {
      height: 34,
      paddingHorizontal: AGROCHORD_SPACING.md,
      borderRadius: AGROCHORD_RADII.pill,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    followButtonFollowing: {
      backgroundColor: colors.primarySoft,
      borderColor: isDark ? colors.border : '#C5D8B7',
    },
    followButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    followButtonFollowingText: {
      color: isDark ? colors.primary : colors.textPrimary,
    },
    questionTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xl,
      lineHeight: 29,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    questionDetails: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 22,
      color: colors.textSecondary,
    },
    tagsRow: {
      flexDirection: 'row' as const,
      flexWrap: 'wrap' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    tagPill: {
      paddingHorizontal: AGROCHORD_SPACING.sm + 2,
      paddingVertical: 5,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: isDark ? colors.surfaceSecondary : colors.surfaceElevated,
    },
    tagText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 17,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    answersHeaderRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      paddingHorizontal: AGROCHORD_SPACING.xxs,
    },
    answersCountText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    sortTrigger: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 4,
      paddingHorizontal: AGROCHORD_SPACING.xs,
      paddingVertical: 4,
      borderRadius: AGROCHORD_RADII.sm,
      backgroundColor: isDark ? colors.surface : colors.surfaceSecondary,
    },
    sortTriggerText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 17,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    answersList: {
      gap: AGROCHORD_SPACING.sm + 2,
    },
    answerCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg + 2,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: 'hidden' as const,
    },
    bestAnswerCard: {
      borderColor: isDark ? colors.success : '#B7D5B4',
    },
    bestBanner: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 6,
      backgroundColor: colors.successSoft,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingVertical: AGROCHORD_SPACING.xs,
    },
    bestBannerText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 17,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.success,
    },
    answerBodyWrap: {
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.sm,
    },
    answerAuthorRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    answerAuthorMeta: {
      flex: 1,
      gap: 2,
    },
    answerAuthorNameRow: {
      flexDirection: 'row' as const,
      flexWrap: 'wrap' as const,
      alignItems: 'center' as const,
      gap: 6,
    },
    answerAuthorName: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    answerTime: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      color: colors.textSecondary,
    },
    answerText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 22,
      color: colors.textPrimary,
    },
    answerDivider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
    },
    answerFooter: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
    },
    answerFooterLeft: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.md,
    },
    metricAction: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 5,
      paddingVertical: 2,
    },
    metricText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: colors.textSecondary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    metricTextLiked: {
      color: colors.error,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
    },
    replyLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textSecondary,
    },
    footerWrap: {
      backgroundColor: colors.background,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xs,
      paddingBottom: AGROCHORD_SPACING.sm,
    },
    writeButton: {
      height: 52,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    writeButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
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
    verifyHintCard: {
      backgroundColor: isDark ? colors.surfaceSecondary : colors.surfaceElevated,
      borderRadius: AGROCHORD_RADII.md,
      padding: AGROCHORD_SPACING.sm,
      gap: 4,
    },
    verifyHintText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 18,
      color: colors.textSecondary,
    },
    verifyHintLink: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.success,
    },
    answerInput: {
      minHeight: 112,
      borderRadius: AGROCHORD_RADII.md,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: isDark ? colors.surfaceSecondary : colors.background,
      padding: AGROCHORD_SPACING.sm + 2,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 22,
      color: colors.textPrimary,
      textAlignVertical: 'top' as const,
    },
    errorText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 18,
      color: colors.error,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
    },
  };
}

export default function CommunityQuestionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createQuestionStyles);

  const authors = useCommunityStore((state) => state.authors);
  const posts = useCommunityStore((state) => state.posts);
  const toggleFollowAuthor = useCommunityStore(
    (state) => state.toggleFollowAuthor,
  );
  const toggleLikeComment = useCommunityStore(
    (state) => state.toggleLikeComment,
  );
  const addComment = useCommunityStore((state) => state.addComment);
  const farmerVerificationStatus = useSettingsStore(
    (state) => state.farmerVerificationStatus,
  );

  const [sortMode, setSortMode] = useState<AnswerSortMode>('best');
  const [answerModalVisible, setAnswerModalVisible] = useState(false);
  const [answerDraft, setAnswerDraft] = useState('');
  const [answerError, setAnswerError] = useState('');

  const authorMap = useMemo(() => {
    const map = new Map<string, CommunityAuthor>();
    for (const entry of authors) {
      map.set(entry.id, entry);
    }
    return map;
  }, [authors]);

  const fallbackAuthor = authors[0]!;
  const question = useMemo(() => {
    const matched = posts.find((entry) => entry.id === id);
    if (matched) {
      return matched;
    }
    return posts.find((entry) => entry.kind === 'question') ?? posts[0]!;
  }, [id, posts]);

  const questionAuthor = authorMap.get(question.authorId) ?? fallbackAuthor;
  const questionAuthorRole = resolveMemberRole(
    questionAuthor,
    farmerVerificationStatus,
  );

  const sortedAnswers = useMemo(() => {
    const copy = [...question.comments];
    if (sortMode === 'best') {
      copy.sort((first, second) => {
        const bestDelta =
          Number(Boolean(second.isBestAnswer)) -
          Number(Boolean(first.isBestAnswer));
        if (bestDelta !== 0) {
          return bestDelta;
        }
        return second.likesCount - first.likesCount;
      });
    }
    return copy;
  }, [question.comments, sortMode]);

  const answerCount = question.comments.length;

  const openProfile = (authorId: string) => {
    router.push({
      pathname: '/community/profile/[id]',
      params: { id: authorId },
    });
  };

  const openWriteModal = (prefill = '') => {
    setAnswerError('');
    setAnswerDraft(prefill);
    setAnswerModalVisible(true);
  };

  const handleSubmitAnswer = () => {
    if (answerDraft.trim().length < 6) {
      setAnswerError('Please write at least 6 characters for your answer.');
      return;
    }
    addComment(question.id, answerDraft);
    setAnswerDraft('');
    setAnswerError('');
    setAnswerModalVisible(false);
  };

  const showExtraDetails =
    Boolean(question.title) &&
    question.title!.trim() !== question.body.trim();

  return (
    <View style={styles.screenContainer}>
      <CommunityHeader title="Question" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.questionCard}>
          <View style={styles.authorRow}>
            <Pressable
              onPress={() => openProfile(questionAuthor.id)}
              style={styles.authorLeft}
            >
              <CommunityAvatar
                initials={questionAuthor.initials}
                tint={questionAuthor.avatarTint}
                role={questionAuthorRole}
              />
              <View style={styles.authorMeta}>
                <View style={styles.authorNameRow}>
                  <Text style={styles.authorName}>
                    {questionAuthor.displayName}
                  </Text>
                  {questionAuthorRole === 'verified_farmer' ? (
                    <CircleCheck
                      color={colors.success}
                      size={15}
                      strokeWidth={2.4}
                    />
                  ) : null}
                  {questionAuthorRole === 'expert' ? (
                    <Star
                      color={colors.warning}
                      fill={colors.warning}
                      size={14}
                      strokeWidth={2}
                    />
                  ) : null}
                </View>
                <Text style={styles.authorTime}>{question.createdAtLabel}</Text>
              </View>
            </Pressable>

            {questionAuthor.id !== CURRENT_MEMBER_ID ? (
              <Pressable
                onPress={() => toggleFollowAuthor(questionAuthor.id)}
                style={[
                  styles.followButton,
                  questionAuthor.isFollowing
                    ? styles.followButtonFollowing
                    : null,
                ]}
              >
                <Text
                  style={[
                    styles.followButtonText,
                    questionAuthor.isFollowing
                      ? styles.followButtonFollowingText
                      : null,
                  ]}
                >
                  {questionAuthor.isFollowing ? 'Following' : 'Follow'}
                </Text>
              </Pressable>
            ) : null}
          </View>

          <Text style={styles.questionTitle}>
            {question.title ?? question.body}
          </Text>

          {showExtraDetails ? (
            <Text style={styles.questionDetails}>{question.body}</Text>
          ) : null}

          {question.tags.length > 0 ? (
            <View style={styles.tagsRow}>
              {question.tags.map((tag) => (
                <View key={tag} style={styles.tagPill}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          ) : null}

          {question.linkedAsset ? (
            <LinkedAssetCard asset={question.linkedAsset} />
          ) : null}
        </View>

        <View style={styles.answersHeaderRow}>
          <Text style={styles.answersCountText}>
            {answerCount} {answerCount === 1 ? 'answer' : 'answers'}
          </Text>
          <Pressable
            onPress={() =>
              setSortMode((prev) => (prev === 'best' ? 'recent' : 'best'))
            }
            style={styles.sortTrigger}
          >
            <Text style={styles.sortTriggerText}>
              {sortMode === 'best' ? 'Best first' : 'Most recent'}
            </Text>
            <ChevronDown color={colors.textPrimary} size={15} strokeWidth={2} />
          </Pressable>
        </View>

        <View style={styles.answersList}>
          {sortedAnswers.map((answer) => {
            const answerAuthor =
              authorMap.get(answer.authorId) ?? fallbackAuthor;
            const answerRole = resolveMemberRole(
              answerAuthor,
              farmerVerificationStatus,
            );

            return (
              <View
                key={answer.id}
                style={[
                  styles.answerCard,
                  answer.isBestAnswer ? styles.bestAnswerCard : null,
                ]}
              >
                {answer.isBestAnswer ? (
                  <View style={styles.bestBanner}>
                    <Star
                      color={colors.success}
                      fill={colors.success}
                      size={14}
                      strokeWidth={2}
                    />
                    <Text style={styles.bestBannerText}>Best answer</Text>
                  </View>
                ) : null}

                <View style={styles.answerBodyWrap}>
                  <View style={styles.answerAuthorRow}>
                    <Pressable onPress={() => openProfile(answerAuthor.id)}>
                      <CommunityAvatar
                        initials={answerAuthor.initials}
                        tint={answerAuthor.avatarTint}
                        role={answerRole}
                        size={38}
                      />
                    </Pressable>
                    <View style={styles.answerAuthorMeta}>
                      <View style={styles.answerAuthorNameRow}>
                        <Pressable onPress={() => openProfile(answerAuthor.id)}>
                          <Text style={styles.answerAuthorName}>
                            {answerAuthor.displayName}
                          </Text>
                        </Pressable>
                        <AuthorBadge role={answerRole} compact />
                      </View>
                      <Text style={styles.answerTime}>
                        {answer.createdAtLabel}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.answerText}>{answer.body}</Text>

                  <View style={styles.answerDivider} />

                  <View style={styles.answerFooter}>
                    <View style={styles.answerFooterLeft}>
                      <Pressable
                        onPress={() => toggleLikeComment(question.id, answer.id)}
                        hitSlop={8}
                        style={styles.metricAction}
                      >
                        <Heart
                          color={
                            answer.isLiked ? colors.error : colors.textSecondary
                          }
                          fill={answer.isLiked ? colors.error : 'transparent'}
                          size={17}
                          strokeWidth={2}
                        />
                        <Text
                          style={[
                            styles.metricText,
                            answer.isLiked ? styles.metricTextLiked : null,
                          ]}
                        >
                          {answer.likesCount}
                        </Text>
                      </Pressable>

                      <Pressable
                        onPress={() =>
                          openWriteModal(`@${answerAuthor.displayName} `)
                        }
                        hitSlop={8}
                      >
                        <Text style={styles.replyLabel}>Reply</Text>
                      </Pressable>
                    </View>

                    <Pressable
                      onPress={() =>
                        void Share.share({
                          message: `${answerAuthor.displayName} answered "${question.title ?? question.body}": ${answer.body}`,
                        })
                      }
                      hitSlop={8}
                    >
                      <Share2
                        color={colors.textSecondary}
                        size={17}
                        strokeWidth={2}
                      />
                    </Pressable>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.footerWrap}>
        <Pressable
          onPress={() => openWriteModal()}
          accessibilityRole="button"
          accessibilityLabel="Write an answer"
          style={({ pressed }) => [
            styles.writeButton,
            pressed ? { opacity: 0.88 } : null,
          ]}
        >
          <Text style={styles.writeButtonText}>Write an answer</Text>
        </Pressable>
      </SafeAreaView>

      <Modal
        visible={answerModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setAnswerModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Write an answer</Text>
              <Pressable
                onPress={() => setAnswerModalVisible(false)}
                hitSlop={8}
                accessibilityLabel="Close answer composer"
              >
                <X color={colors.textSecondary} size={22} />
              </Pressable>
            </View>

            {farmerVerificationStatus !== 'verified' ? (
              <View style={styles.verifyHintCard}>
                <Text style={styles.verifyHintText}>
                  Want a Verified Farmer badge displayed on your community answers?
                </Text>
                <Pressable
                  onPress={() => {
                    setAnswerModalVisible(false);
                    router.push('/settings/verification');
                  }}
                >
                  <Text style={styles.verifyHintLink}>
                    Verify as a farmer in Settings
                  </Text>
                </Pressable>
              </View>
            ) : null}

            <TextInput
              value={answerDraft}
              onChangeText={(value) => {
                setAnswerDraft(value);
                if (answerError) {
                  setAnswerError('');
                }
              }}
              multiline
              placeholder="Share your experience or farming guidance..."
              placeholderTextColor={colors.textMuted}
              style={styles.answerInput}
            />

            {answerError ? (
              <Text style={styles.errorText}>{answerError}</Text>
            ) : null}

            <Pressable onPress={handleSubmitAnswer} style={styles.writeButton}>
              <Text style={styles.writeButtonText}>Post Answer</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import type { CommunityAuthor } from '@agrochord/types';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ChevronDown,
  CircleCheck,
  EllipsisVertical,
  Flag,
  Heart,
  MessageCircle,
  Send,
  Share2,
  Star,
  X,
} from 'lucide-react-native';
import { type ComponentRef, useMemo, useRef, useState } from 'react';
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
import {
  CURRENT_MEMBER_ID,
  resolveCommunityImage,
} from '@/data/community-seed';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import {
  resolveMemberRole,
  useCommunityStore,
} from '@/stores/use-community-store';
import { useSettingsStore } from '@/stores/use-settings-store';

type CommentSortMode = 'recent' | 'liked';

function createPostDetailStyles(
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
    postCard: {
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
    authorSubline: {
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
    bodyText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 24,
      color: colors.textPrimary,
    },
    postPhoto: {
      width: '100%' as const,
      height: 215,
      borderRadius: AGROCHORD_RADII.md,
    },
    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
    },
    metricsRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
    },
    metricsLeft: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.md,
    },
    metricAction: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 6,
      paddingVertical: 2,
    },
    metricText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: colors.textSecondary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    metricTextLiked: {
      color: colors.error,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
    },
    commentsHeaderRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      paddingHorizontal: AGROCHORD_SPACING.xxs,
    },
    commentsTitle: {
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
    commentsList: {
      gap: AGROCHORD_SPACING.sm,
    },
    commentCard: {
      flexDirection: 'row' as const,
      alignItems: 'flex-start' as const,
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.sm + 2,
      gap: AGROCHORD_SPACING.sm,
    },
    commentContent: {
      flex: 1,
      gap: 5,
    },
    commentHeader: {
      flexDirection: 'row' as const,
      flexWrap: 'wrap' as const,
      alignItems: 'center' as const,
      gap: 6,
    },
    commentAuthorName: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 19,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    commentTime: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      color: colors.textSecondary,
    },
    commentBody: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 20,
      color: colors.textPrimary,
    },
    commentFooter: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.md,
      marginTop: 2,
    },
    replyLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 17,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textSecondary,
    },
    composerSafeArea: {
      backgroundColor: colors.surface,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xs + 2,
      paddingBottom: AGROCHORD_SPACING.xs + 2,
    },
    composerRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs + 2,
    },
    composerInput: {
      flex: 1,
      minHeight: 40,
      maxHeight: 96,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: isDark ? colors.surfaceSecondary : colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingVertical: AGROCHORD_SPACING.xs,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      color: colors.textPrimary,
    },
    sendButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    sendButtonDisabled: {
      opacity: 0.45,
    },
    reportNoticeBanner: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      backgroundColor: colors.successSoft,
      borderRadius: AGROCHORD_RADII.md,
      padding: AGROCHORD_SPACING.sm,
      gap: AGROCHORD_SPACING.xs,
    },
    reportNoticeText: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.success,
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
      gap: AGROCHORD_SPACING.sm,
    },
    modalHeader: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      marginBottom: AGROCHORD_SPACING.xxs,
    },
    modalTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    sheetActionRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
      paddingVertical: AGROCHORD_SPACING.sm,
      paddingHorizontal: AGROCHORD_SPACING.sm,
      borderRadius: AGROCHORD_RADII.md,
      backgroundColor: isDark ? colors.surfaceSecondary : colors.background,
    },
    sheetActionText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
  };
}

export default function CommunityPostDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createPostDetailStyles);

  const authors = useCommunityStore((state) => state.authors);
  const posts = useCommunityStore((state) => state.posts);
  const toggleFollowAuthor = useCommunityStore(
    (state) => state.toggleFollowAuthor,
  );
  const toggleLikePost = useCommunityStore((state) => state.toggleLikePost);
  const toggleLikeComment = useCommunityStore(
    (state) => state.toggleLikeComment,
  );
  const addComment = useCommunityStore((state) => state.addComment);
  const farmerVerificationStatus = useSettingsStore(
    (state) => state.farmerVerificationStatus,
  );

  const commentInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [commentText, setCommentText] = useState('');
  const [sortMode, setSortMode] = useState<CommentSortMode>('recent');
  const [menuVisible, setMenuVisible] = useState(false);
  const [reportedNoticeVisible, setReportedNoticeVisible] = useState(false);

  const authorMap = useMemo(() => {
    const map = new Map<string, CommunityAuthor>();
    for (const entry of authors) {
      map.set(entry.id, entry);
    }
    return map;
  }, [authors]);

  const fallbackAuthor = authors[0]!;
  const currentUserAuthor =
    authorMap.get(CURRENT_MEMBER_ID) ?? fallbackAuthor;
  const currentUserRole = resolveMemberRole(
    currentUserAuthor,
    farmerVerificationStatus,
  );

  const post = useMemo(
    () => posts.find((entry) => entry.id === id) ?? posts[0]!,
    [id, posts],
  );

  const postAuthor = authorMap.get(post.authorId) ?? fallbackAuthor;
  const postAuthorRole = resolveMemberRole(postAuthor, farmerVerificationStatus);

  const sortedComments = useMemo(() => {
    const copy = [...post.comments];
    if (sortMode === 'liked') {
      copy.sort((first, second) => second.likesCount - first.likesCount);
    }
    return copy;
  }, [post.comments, sortMode]);

  const handleSendComment = () => {
    if (!commentText.trim()) {
      return;
    }
    addComment(post.id, commentText);
    setCommentText('');
  };

  const handleReplyToAuthor = (displayName: string) => {
    setCommentText(`@${displayName} `);
    commentInputRef.current?.focus();
  };

  const handleSharePost = () => {
    setMenuVisible(false);
    void Share.share({
      message: `${postAuthor.displayName} on Agrochord Community: "${post.body}"`,
    });
  };

  const openProfile = (authorId: string) => {
    router.push({
      pathname: '/community/profile/[id]',
      params: { id: authorId },
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.screenContainer}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <CommunityHeader
        rightAction={
          <Pressable
            onPress={() => setMenuVisible(true)}
            hitSlop={10}
            accessibilityLabel="Post options"
          >
            <EllipsisVertical color={colors.textPrimary} size={21} />
          </Pressable>
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {reportedNoticeVisible ? (
          <View style={styles.reportNoticeBanner}>
            <CircleCheck color={colors.success} size={18} strokeWidth={2.2} />
            <Text style={styles.reportNoticeText}>
              Post flagged for community moderation review.
            </Text>
          </View>
        ) : null}

        <View style={styles.postCard}>
          <View style={styles.authorRow}>
            <Pressable
              onPress={() => openProfile(postAuthor.id)}
              style={styles.authorLeft}
            >
              <CommunityAvatar
                initials={postAuthor.initials}
                tint={postAuthor.avatarTint}
                role={postAuthorRole}
              />
              <View style={styles.authorMeta}>
                <View style={styles.authorNameRow}>
                  <Text style={styles.authorName}>{postAuthor.displayName}</Text>
                  {postAuthorRole === 'verified_farmer' ? (
                    <CircleCheck
                      color={colors.success}
                      size={15}
                      strokeWidth={2.4}
                    />
                  ) : null}
                  {postAuthorRole === 'expert' ? (
                    <Star
                      color={colors.warning}
                      fill={colors.warning}
                      size={14}
                      strokeWidth={2}
                    />
                  ) : null}
                </View>
                <Text style={styles.authorSubline}>
                  {postAuthorRole === 'expert'
                    ? 'Expert · '
                    : postAuthorRole === 'verified_farmer'
                      ? 'Verified Farmer · '
                      : ''}
                  {post.createdAtLabel}
                </Text>
              </View>
            </Pressable>

            {postAuthor.id !== CURRENT_MEMBER_ID ? (
              <Pressable
                onPress={() => toggleFollowAuthor(postAuthor.id)}
                style={[
                  styles.followButton,
                  postAuthor.isFollowing ? styles.followButtonFollowing : null,
                ]}
              >
                <Text
                  style={[
                    styles.followButtonText,
                    postAuthor.isFollowing
                      ? styles.followButtonFollowingText
                      : null,
                  ]}
                >
                  {postAuthor.isFollowing ? 'Following' : 'Follow'}
                </Text>
              </Pressable>
            ) : null}
          </View>

          <Text style={styles.bodyText}>{post.body}</Text>

          {post.imageKey ? (
            <Image
              source={resolveCommunityImage(post.imageKey)}
              style={styles.postPhoto}
              contentFit="cover"
              cachePolicy="memory-disk"
            />
          ) : null}

          {post.linkedAsset ? <LinkedAssetCard asset={post.linkedAsset} /> : null}

          <View style={styles.divider} />

          <View style={styles.metricsRow}>
            <View style={styles.metricsLeft}>
              <Pressable
                onPress={() => toggleLikePost(post.id)}
                hitSlop={8}
                style={styles.metricAction}
              >
                <Heart
                  color={post.isLiked ? colors.error : colors.textSecondary}
                  fill={post.isLiked ? colors.error : 'transparent'}
                  size={19}
                  strokeWidth={2}
                />
                <Text
                  style={[
                    styles.metricText,
                    post.isLiked ? styles.metricTextLiked : null,
                  ]}
                >
                  {post.likesCount}
                </Text>
              </Pressable>

              <View style={styles.metricAction}>
                <MessageCircle
                  color={colors.textSecondary}
                  size={19}
                  strokeWidth={2}
                />
                <Text style={styles.metricText}>{post.comments.length}</Text>
              </View>
            </View>

            <Pressable
              onPress={handleSharePost}
              hitSlop={8}
              style={styles.metricAction}
            >
              <Share2 color={colors.textSecondary} size={18} strokeWidth={2} />
              <Text style={styles.metricText}>Share</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.commentsHeaderRow}>
          <Text style={styles.commentsTitle}>
            Comments ({post.comments.length})
          </Text>
          <Pressable
            onPress={() =>
              setSortMode((prev) => (prev === 'recent' ? 'liked' : 'recent'))
            }
            style={styles.sortTrigger}
          >
            <Text style={styles.sortTriggerText}>
              {sortMode === 'recent' ? 'Most recent' : 'Top liked'}
            </Text>
            <ChevronDown color={colors.textPrimary} size={15} strokeWidth={2} />
          </Pressable>
        </View>

        <View style={styles.commentsList}>
          {sortedComments.map((comment) => {
            const commentAuthor =
              authorMap.get(comment.authorId) ?? fallbackAuthor;
            const commentRole = resolveMemberRole(
              commentAuthor,
              farmerVerificationStatus,
            );

            return (
              <View key={comment.id} style={styles.commentCard}>
                <Pressable onPress={() => openProfile(commentAuthor.id)}>
                  <CommunityAvatar
                    initials={commentAuthor.initials}
                    tint={commentAuthor.avatarTint}
                    role={commentRole}
                    size={36}
                  />
                </Pressable>

                <View style={styles.commentContent}>
                  <View style={styles.commentHeader}>
                    <Pressable onPress={() => openProfile(commentAuthor.id)}>
                      <Text style={styles.commentAuthorName}>
                        {commentAuthor.displayName}
                      </Text>
                    </Pressable>
                    <AuthorBadge role={commentRole} compact />
                    <Text style={styles.commentTime}>
                      {comment.createdAtLabel}
                    </Text>
                  </View>

                  <Text style={styles.commentBody}>{comment.body}</Text>

                  <View style={styles.commentFooter}>
                    <Pressable
                      onPress={() => toggleLikeComment(post.id, comment.id)}
                      hitSlop={8}
                      style={styles.metricAction}
                    >
                      <Heart
                        color={
                          comment.isLiked ? colors.error : colors.textSecondary
                        }
                        fill={comment.isLiked ? colors.error : 'transparent'}
                        size={15}
                        strokeWidth={2}
                      />
                      <Text
                        style={[
                          styles.metricText,
                          comment.isLiked ? styles.metricTextLiked : null,
                        ]}
                      >
                        {comment.likesCount}
                      </Text>
                    </Pressable>

                    <Pressable
                      onPress={() =>
                        handleReplyToAuthor(commentAuthor.displayName)
                      }
                      hitSlop={8}
                    >
                      <Text style={styles.replyLabel}>Reply</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.composerSafeArea}>
        <View style={styles.composerRow}>
          <CommunityAvatar
            initials={currentUserAuthor.initials}
            tint={currentUserAuthor.avatarTint}
            role={currentUserRole}
            size={36}
          />
          <TextInput
            ref={commentInputRef}
            value={commentText}
            onChangeText={setCommentText}
            placeholder="Add a comment..."
            placeholderTextColor={colors.textMuted}
            style={styles.composerInput}
            returnKeyType="send"
            onSubmitEditing={handleSendComment}
          />
          <Pressable
            onPress={handleSendComment}
            disabled={!commentText.trim()}
            accessibilityRole="button"
            accessibilityLabel="Send comment"
            style={[
              styles.sendButton,
              !commentText.trim() ? styles.sendButtonDisabled : null,
            ]}
          >
            <Send color={colors.textOnPrimary} size={17} strokeWidth={2.2} />
          </Pressable>
        </View>
      </SafeAreaView>

      <Modal
        visible={menuVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setMenuVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Post options</Text>
              <Pressable
                onPress={() => setMenuVisible(false)}
                hitSlop={8}
                accessibilityLabel="Close menu"
              >
                <X color={colors.textSecondary} size={20} />
              </Pressable>
            </View>
            <Pressable onPress={handleSharePost} style={styles.sheetActionRow}>
              <Share2 color={colors.textPrimary} size={19} />
              <Text style={styles.sheetActionText}>Share post</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setMenuVisible(false);
                setReportedNoticeVisible(true);
              }}
              style={styles.sheetActionRow}
            >
              <Flag color={colors.error} size={19} />
              <Text style={[styles.sheetActionText, { color: colors.error }]}>
                Report post
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

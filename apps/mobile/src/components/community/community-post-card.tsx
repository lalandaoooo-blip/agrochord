import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import type {
  CommunityAuthor,
  CommunityMemberRole,
  CommunityPost,
} from '@agrochord/types';
import {
  ArrowRight,
  CircleCheck,
  Heart,
  MessageCircle,
  Share2,
  Star,
} from 'lucide-react-native';
import { memo } from 'react';
import { Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { CommunityAvatar } from '@/components/community/community-avatar';
import { LinkedAssetCard } from '@/components/community/linked-asset-card';
import { CURRENT_MEMBER_ID } from '@/data/community-seed';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

interface CommunityPostCardProps {
  post: CommunityPost;
  author: CommunityAuthor;
  effectiveRole: CommunityMemberRole;
  onPressPost: (post: CommunityPost) => void;
  onPressAuthor: (authorId: string) => void;
  onToggleFollow: (authorId: string) => void;
  onToggleLike: (postId: string) => void;
}

function createPostCardStyles(
  colors: AgrochordThemeColors,
  mode: ResolvedTheme,
) {
  const isDark = mode === 'dark';

  return {
    card: {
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
    authorMetaWrap: {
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
      height: 32,
      paddingHorizontal: AGROCHORD_SPACING.sm + 2,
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
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    followButtonFollowingText: {
      color: isDark ? colors.primary : colors.textPrimary,
    },
    questionTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 23,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    bodyText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 22,
      color: colors.textPrimary,
    },
    tagsRow: {
      flexDirection: 'row' as const,
      flexWrap: 'wrap' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    tagPill: {
      paddingHorizontal: AGROCHORD_SPACING.sm,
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
    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
    },
    footerRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    metricsGroup: {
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
    shareAction: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 6,
      paddingVertical: 2,
    },
    shareText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textSecondary,
    },
    answersLink: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 4,
      paddingVertical: 2,
    },
    answersLinkText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.success,
    },
  };
}

export const CommunityPostCard = memo(function CommunityPostCard({
  post,
  author,
  effectiveRole,
  onPressPost,
  onPressAuthor,
  onToggleFollow,
  onToggleLike,
}: CommunityPostCardProps) {
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createPostCardStyles);

  const isCurrentUser = author.id === CURRENT_MEMBER_ID;
  const isQuestion = post.kind === 'question';
  const rolePrefix =
    effectiveRole === 'expert'
      ? 'Expert · '
      : effectiveRole === 'verified_farmer'
        ? 'Verified Farmer · '
        : '';
  const answerCount = post.comments.length;

  const handleShare = () => {
    void Share.share({
      message: `${author.displayName} on Agrochord Community: "${post.body}"`,
    });
  };

  return (
    <View style={styles.card}>
      <View style={styles.authorRow}>
        <Pressable
          onPress={() => onPressAuthor(author.id)}
          style={styles.authorLeft}
        >
          <CommunityAvatar
            initials={author.initials}
            tint={author.avatarTint}
            role={effectiveRole}
          />
          <View style={styles.authorMetaWrap}>
            <View style={styles.authorNameRow}>
              <Text numberOfLines={1} style={styles.authorName}>
                {author.displayName}
              </Text>
              {effectiveRole === 'verified_farmer' ? (
                <CircleCheck
                  color={colors.success}
                  size={15}
                  strokeWidth={2.4}
                />
              ) : null}
              {effectiveRole === 'expert' ? (
                <Star
                  color={colors.warning}
                  fill={colors.warning}
                  size={14}
                  strokeWidth={2}
                />
              ) : null}
            </View>
            <Text numberOfLines={1} style={styles.authorSubline}>
              {rolePrefix}
              {post.createdAtLabel}
            </Text>
          </View>
        </Pressable>

        {!isCurrentUser ? (
          <Pressable
            onPress={() => onToggleFollow(author.id)}
            style={[
              styles.followButton,
              author.isFollowing ? styles.followButtonFollowing : null,
            ]}
          >
            <Text
              style={[
                styles.followButtonText,
                author.isFollowing ? styles.followButtonFollowingText : null,
              ]}
            >
              {author.isFollowing ? 'Following' : 'Follow'}
            </Text>
          </Pressable>
        ) : null}
      </View>

      <Pressable onPress={() => onPressPost(post)} style={{ gap: AGROCHORD_SPACING.sm }}>
        {isQuestion ? (
          <Text style={styles.questionTitle}>
            {post.title ?? post.body}
          </Text>
        ) : (
          <Text style={styles.bodyText}>{post.body}</Text>
        )}

        {isQuestion && post.tags.length > 0 ? (
          <View style={styles.tagsRow}>
            {post.tags.map((tag) => (
              <View key={tag} style={styles.tagPill}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </Pressable>

      {!isQuestion && post.linkedAsset ? (
        <LinkedAssetCard asset={post.linkedAsset} />
      ) : null}

      <View style={styles.divider} />

      <View style={styles.footerRow}>
        <View style={styles.metricsGroup}>
          <Pressable
            onPress={() => onToggleLike(post.id)}
            hitSlop={8}
            style={styles.metricAction}
          >
            <Heart
              color={post.isLiked ? colors.error : colors.textSecondary}
              fill={post.isLiked ? colors.error : 'transparent'}
              size={18}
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

          <Pressable
            onPress={() => onPressPost(post)}
            hitSlop={8}
            style={styles.metricAction}
          >
            <MessageCircle
              color={colors.textSecondary}
              size={18}
              strokeWidth={2}
            />
            <Text style={styles.metricText}>{answerCount}</Text>
          </Pressable>
        </View>

        {isQuestion ? (
          <Pressable
            onPress={() => onPressPost(post)}
            hitSlop={8}
            style={styles.answersLink}
          >
            <Text style={styles.answersLinkText}>
              {answerCount} {answerCount === 1 ? 'answer' : 'answers'}
            </Text>
            <ArrowRight color={colors.success} size={15} strokeWidth={2.4} />
          </Pressable>
        ) : (
          <Pressable
            onPress={handleShare}
            hitSlop={8}
            style={styles.shareAction}
          >
            <Share2 color={colors.textSecondary} size={17} strokeWidth={2} />
            <Text style={styles.shareText}>Share</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
});

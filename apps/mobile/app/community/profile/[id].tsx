import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import type { CommunityPost } from '@agrochord/types';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  CircleCheck,
  CircleHelp,
  EllipsisVertical,
  Flag,
  Heart,
  MapPin,
  MessageCircle,
  Share2,
  Sprout,
  Star,
  X,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Share,
  Text,
  View,
} from 'react-native';
import { AuthorBadge } from '@/components/community/author-badge';
import { CommunityAvatar } from '@/components/community/community-avatar';
import { CommunityHeader } from '@/components/community/community-header';
import {
  CURRENT_MEMBER_ID,
  resolveCommunityImage,
} from '@/data/community-seed';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import {
  formatCompactCount,
  resolveMemberRole,
  useCommunityStore,
} from '@/stores/use-community-store';
import { useSettingsStore } from '@/stores/use-settings-store';

function createProfileStyles(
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
    heroSection: {
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs + 2,
    },
    nameRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 6,
      marginTop: AGROCHORD_SPACING.xxs,
    },
    displayName: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xl + 2,
      lineHeight: 30,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    locationRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 4,
    },
    locationText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 17,
      color: colors.textSecondary,
    },
    statsRow: {
      flexDirection: 'row' as const,
      width: '100%' as const,
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg + 2,
      borderWidth: 1,
      borderColor: colors.border,
      paddingVertical: AGROCHORD_SPACING.sm + 2,
      marginTop: AGROCHORD_SPACING.xxs,
    },
    statCell: {
      flex: 1,
      alignItems: 'center' as const,
      gap: 2,
    },
    statValue: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg + 1,
      lineHeight: 24,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    statLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 17,
      color: colors.textSecondary,
    },
    followButton: {
      width: '100%' as const,
      height: 48,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    followButtonFollowing: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    followButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 21,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
    followButtonFollowingText: {
      color: colors.textPrimary,
    },
    aboutCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg + 2,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.xs,
    },
    sectionHeading: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    aboutBody: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 21,
      color: colors.textSecondary,
    },
    contributionsHeader: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      paddingHorizontal: AGROCHORD_SPACING.xxs,
    },
    countCaption: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 17,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textSecondary,
    },
    contributionsList: {
      gap: AGROCHORD_SPACING.sm,
    },
    contributionCard: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg + 2,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.sm + 2,
      gap: AGROCHORD_SPACING.sm + 2,
    },
    contributionThumb: {
      width: 68,
      height: 68,
      borderRadius: AGROCHORD_RADII.md,
    },
    contributionIconFallback: {
      width: 68,
      height: 68,
      borderRadius: AGROCHORD_RADII.md,
      backgroundColor: isDark ? colors.surfaceSecondary : colors.surfaceElevated,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    contributionMeta: {
      flex: 1,
      gap: 4,
    },
    contributionTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 21,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    contributionTime: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 17,
      color: colors.textSecondary,
    },
    contributionMetrics: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.md,
      marginTop: 2,
    },
    metricPair: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 4,
    },
    metricText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 16,
      color: colors.textSecondary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    reportedBanner: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      backgroundColor: colors.successSoft,
      borderRadius: AGROCHORD_RADII.md,
      padding: AGROCHORD_SPACING.sm,
      gap: AGROCHORD_SPACING.xs,
    },
    reportedText: {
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

export default function CommunityMemberProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createProfileStyles);

  const authors = useCommunityStore((state) => state.authors);
  const posts = useCommunityStore((state) => state.posts);
  const toggleFollowAuthor = useCommunityStore(
    (state) => state.toggleFollowAuthor,
  );
  const farmerVerificationStatus = useSettingsStore(
    (state) => state.farmerVerificationStatus,
  );

  const [menuVisible, setMenuVisible] = useState(false);
  const [reportedVisible, setReportedVisible] = useState(false);

  const member = useMemo(
    () => authors.find((entry) => entry.id === id) ?? authors[0]!,
    [authors, id],
  );

  const memberRole = resolveMemberRole(member, farmerVerificationStatus);

  const memberPosts = useMemo(
    () => posts.filter((post) => post.authorId === member.id),
    [member.id, posts],
  );

  const handleOpenContribution = (post: CommunityPost) => {
    if (post.kind === 'question') {
      router.push({
        pathname: '/community/question/[id]',
        params: { id: post.id },
      });
    } else {
      router.push({
        pathname: '/community/post/[id]',
        params: { id: post.id },
      });
    }
  };

  const handleShareProfile = () => {
    setMenuVisible(false);
    void Share.share({
      message: `Check out ${member.displayName}'s farm insights on Agrochord Community.`,
    });
  };

  return (
    <View style={styles.screenContainer}>
      <CommunityHeader
        rightAction={
          <Pressable
            onPress={() => setMenuVisible(true)}
            hitSlop={10}
            accessibilityLabel="Profile options"
          >
            <EllipsisVertical color={colors.textPrimary} size={21} />
          </Pressable>
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {reportedVisible ? (
          <View style={styles.reportedBanner}>
            <CircleCheck color={colors.success} size={18} strokeWidth={2.2} />
            <Text style={styles.reportedText}>
              Profile reported to community moderation.
            </Text>
          </View>
        ) : null}

        <View style={styles.heroSection}>
          <CommunityAvatar
            initials={member.initials}
            tint={member.avatarTint}
            role={memberRole}
            size={86}
          />

          <View style={styles.nameRow}>
            <Text style={styles.displayName}>{member.displayName}</Text>
            {memberRole === 'verified_farmer' ? (
              <CircleCheck
                color={colors.success}
                size={19}
                strokeWidth={2.4}
              />
            ) : null}
            {memberRole === 'expert' ? (
              <Star
                color={colors.warning}
                fill={colors.warning}
                size={18}
                strokeWidth={2}
              />
            ) : null}
          </View>

          <AuthorBadge role={memberRole} />

          <View style={styles.locationRow}>
            <MapPin color={colors.textSecondary} size={14} strokeWidth={2} />
            <Text style={styles.locationText}>{member.locationLabel}</Text>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statCell}>
              <Text style={styles.statValue}>{memberPosts.length}</Text>
              <Text style={styles.statLabel}>Posts</Text>
            </View>
            <View style={styles.statCell}>
              <Text style={styles.statValue}>
                {formatCompactCount(member.followersCount)}
              </Text>
              <Text style={styles.statLabel}>Followers</Text>
            </View>
            <View style={styles.statCell}>
              <Text style={styles.statValue}>{member.followingCount}</Text>
              <Text style={styles.statLabel}>Following</Text>
            </View>
          </View>

          {member.id !== CURRENT_MEMBER_ID ? (
            <Pressable
              onPress={() => toggleFollowAuthor(member.id)}
              style={[
                styles.followButton,
                member.isFollowing ? styles.followButtonFollowing : null,
              ]}
            >
              <Text
                style={[
                  styles.followButtonText,
                  member.isFollowing ? styles.followButtonFollowingText : null,
                ]}
              >
                {member.isFollowing ? 'Following' : 'Follow'}
              </Text>
            </Pressable>
          ) : null}
        </View>

        <View style={styles.aboutCard}>
          <Text style={styles.sectionHeading}>About</Text>
          <Text style={styles.aboutBody}>{member.bio}</Text>
        </View>

        <View style={styles.contributionsHeader}>
          <Text style={styles.sectionHeading}>Recent contributions</Text>
          <Text style={styles.countCaption}>
            {memberPosts.length}{' '}
            {memberPosts.length === 1 ? 'entry' : 'entries'}
          </Text>
        </View>

        <View style={styles.contributionsList}>
          {memberPosts.map((contribution) => {
            const thumbKey =
              contribution.imageKey ?? contribution.linkedAsset?.imageKey;
            return (
              <Pressable
                key={contribution.id}
                onPress={() => handleOpenContribution(contribution)}
                style={({ pressed }) => [
                  styles.contributionCard,
                  pressed ? { opacity: 0.85 } : null,
                ]}
              >
                {thumbKey ? (
                  <Image
                    source={resolveCommunityImage(thumbKey)}
                    style={styles.contributionThumb}
                    contentFit="cover"
                    cachePolicy="memory-disk"
                  />
                ) : (
                  <View style={styles.contributionIconFallback}>
                    {contribution.kind === 'question' ? (
                      <CircleHelp color={colors.success} size={24} />
                    ) : (
                      <Sprout color={colors.success} size={24} />
                    )}
                  </View>
                )}

                <View style={styles.contributionMeta}>
                  <Text numberOfLines={2} style={styles.contributionTitle}>
                    {contribution.title ?? contribution.body}
                  </Text>
                  <Text style={styles.contributionTime}>
                    {contribution.createdAtLabel}
                  </Text>
                  <View style={styles.contributionMetrics}>
                    <View style={styles.metricPair}>
                      <Heart color={colors.textSecondary} size={14} />
                      <Text style={styles.metricText}>
                        {contribution.likesCount}
                      </Text>
                    </View>
                    <View style={styles.metricPair}>
                      <MessageCircle color={colors.textSecondary} size={14} />
                      <Text style={styles.metricText}>
                        {contribution.comments.length}
                      </Text>
                    </View>
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <Modal
        visible={menuVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setMenuVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Member options</Text>
              <Pressable
                onPress={() => setMenuVisible(false)}
                hitSlop={8}
                accessibilityLabel="Close menu"
              >
                <X color={colors.textSecondary} size={20} />
              </Pressable>
            </View>
            <Pressable
              onPress={handleShareProfile}
              style={styles.sheetActionRow}
            >
              <Share2 color={colors.textPrimary} size={19} />
              <Text style={styles.sheetActionText}>Share profile</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setMenuVisible(false);
                setReportedVisible(true);
              }}
              style={styles.sheetActionRow}
            >
              <Flag color={colors.error} size={19} />
              <Text style={[styles.sheetActionText, { color: colors.error }]}>
                Report profile
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

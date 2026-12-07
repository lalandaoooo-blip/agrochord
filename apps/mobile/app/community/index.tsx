import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import type {
  CommunityAuthor,
  CommunityFeedTab,
  CommunityMemberRole,
  CommunityPost,
  CommunitySortOption,
} from '@agrochord/types';
import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { ChevronDown, Plus } from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { CommunityAvatar } from '@/components/community/community-avatar';
import { CommunityHeader } from '@/components/community/community-header';
import { CommunityPostCard } from '@/components/community/community-post-card';
import { CURRENT_MEMBER_ID } from '@/data/community-seed';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import {
  resolveMemberRole,
  useCommunityStore,
} from '@/stores/use-community-store';
import { useSettingsStore } from '@/stores/use-settings-store';

interface FeedTabDescriptor {
  key: CommunityFeedTab;
  label: string;
}

interface CommunityFeedRowItem {
  post: CommunityPost;
  author: CommunityAuthor;
  effectiveRole: CommunityMemberRole;
}

const FEED_TABS: readonly FeedTabDescriptor[] = [
  { key: 'for_you', label: 'For You' },
  { key: 'following', label: 'Following' },
  { key: 'experts', label: 'Experts' },
];

function createFeedStyles(
  colors: AgrochordThemeColors,
  mode: ResolvedTheme,
) {
  const isDark = mode === 'dark';

  return {
    screenContainer: {
      flex: 1,
      backgroundColor: colors.background,
    },
    controlsContainer: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xxs,
      paddingBottom: AGROCHORD_SPACING.sm,
      gap: AGROCHORD_SPACING.sm + 2,
    },
    tabsRow: {
      flexDirection: 'row' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    tabPill: {
      height: 36,
      paddingHorizontal: AGROCHORD_SPACING.md,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    tabPillActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    tabText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textSecondary,
    },
    tabTextActive: {
      color: colors.textOnPrimary,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
    },
    composerBar: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.pill,
      borderWidth: 1,
      borderColor: colors.border,
      paddingVertical: 6,
      paddingLeft: 8,
      paddingRight: 6,
      gap: AGROCHORD_SPACING.sm,
    },
    composerPlaceholder: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 20,
      color: colors.textSecondary,
    },
    composerPlusCircle: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: colors.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    sectionHeaderRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      paddingTop: 2,
    },
    sectionTitle: {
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
    listContent: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingBottom: AGROCHORD_SPACING.xxl,
    },
    itemSeparator: {
      height: AGROCHORD_SPACING.sm + 2,
    },
    emptyCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg + 2,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.lg,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
      marginTop: AGROCHORD_SPACING.sm,
    },
    emptyTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      textAlign: 'center' as const,
    },
    emptySubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 20,
      color: colors.textSecondary,
      textAlign: 'center' as const,
    },
  };
}

export default function CommunityFeedScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createFeedStyles);

  const authors = useCommunityStore((state) => state.authors);
  const posts = useCommunityStore((state) => state.posts);
  const toggleFollowAuthor = useCommunityStore(
    (state) => state.toggleFollowAuthor,
  );
  const toggleLikePost = useCommunityStore((state) => state.toggleLikePost);
  const farmerVerificationStatus = useSettingsStore(
    (state) => state.farmerVerificationStatus,
  );

  const [activeTab, setActiveTab] = useState<CommunityFeedTab>('for_you');
  const [sortOption, setSortOption] = useState<CommunitySortOption>('latest');

  const currentUserAuthor = useMemo(
    () =>
      authors.find((entry) => entry.id === CURRENT_MEMBER_ID) ??
      authors[0]!,
    [authors],
  );

  const currentUserRole = resolveMemberRole(
    currentUserAuthor,
    farmerVerificationStatus,
  );

  const feedRows = useMemo<readonly CommunityFeedRowItem[]>(() => {
    const authorById = new Map<string, CommunityAuthor>();
    for (const entry of authors) {
      authorById.set(entry.id, entry);
    }

    const filtered: CommunityFeedRowItem[] = [];
    for (const post of posts) {
      const matchedAuthor = authorById.get(post.authorId) ?? currentUserAuthor;
      const effectiveRole = resolveMemberRole(
        matchedAuthor,
        farmerVerificationStatus,
      );

      if (activeTab === 'following' && !matchedAuthor.isFollowing) {
        if (matchedAuthor.id !== CURRENT_MEMBER_ID) {
          continue;
        }
      }

      if (activeTab === 'experts' && effectiveRole !== 'expert') {
        continue;
      }

      filtered.push({
        post,
        author: matchedAuthor,
        effectiveRole,
      });
    }

    if (sortOption === 'popular') {
      filtered.sort(
        (first, second) => second.post.likesCount - first.post.likesCount,
      );
    } else {
      filtered.sort(
        (first, second) =>
          second.post.createdTimestampMs - first.post.createdTimestampMs,
      );
    }

    return filtered;
  }, [
    activeTab,
    authors,
    currentUserAuthor,
    farmerVerificationStatus,
    posts,
    sortOption,
  ]);

  const handleOpenPost = useCallback(
    (post: CommunityPost) => {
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
    },
    [router],
  );

  const handleOpenProfile = useCallback(
    (authorId: string) => {
      router.push({
        pathname: '/community/profile/[id]',
        params: { id: authorId },
      });
    },
    [router],
  );

  return (
    <View style={styles.screenContainer}>
      <CommunityHeader title="Community" />

      <View style={styles.controlsContainer}>
        <View style={styles.tabsRow}>
          {FEED_TABS.map((tab) => {
            const isSelected = tab.key === activeTab;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setActiveTab(tab.key)}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                style={[
                  styles.tabPill,
                  isSelected ? styles.tabPillActive : null,
                ]}
              >
                <Text
                  style={[
                    styles.tabText,
                    isSelected ? styles.tabTextActive : null,
                  ]}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          onPress={() => router.push('/community/create')}
          accessibilityRole="button"
          accessibilityLabel="Share an update or ask a question"
          style={({ pressed }) => [
            styles.composerBar,
            pressed ? { opacity: 0.85 } : null,
          ]}
        >
          <CommunityAvatar
            initials={currentUserAuthor.initials}
            tint={currentUserAuthor.avatarTint}
            role={currentUserRole}
            size={34}
          />
          <Text numberOfLines={1} style={styles.composerPlaceholder}>
            Share an update or ask a question...
          </Text>
          <View style={styles.composerPlusCircle}>
            <Plus color={colors.textOnPrimary} size={18} strokeWidth={2.5} />
          </View>
        </Pressable>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Recent discussions</Text>
          <Pressable
            onPress={() =>
              setSortOption((prev) =>
                prev === 'latest' ? 'popular' : 'latest',
              )
            }
            style={styles.sortTrigger}
          >
            <Text style={styles.sortTriggerText}>
              {sortOption === 'latest' ? 'Latest first' : 'Most liked'}
            </Text>
            <ChevronDown color={colors.textPrimary} size={15} strokeWidth={2} />
          </Pressable>
        </View>
      </View>

      <FlashList
        data={feedRows}
        keyExtractor={(row: CommunityFeedRowItem) => row.post.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.itemSeparator} />}
        renderItem={({ item }: { item: CommunityFeedRowItem }) => (
          <CommunityPostCard
            post={item.post}
            author={item.author}
            effectiveRole={item.effectiveRole}
            onPressPost={handleOpenPost}
            onPressAuthor={handleOpenProfile}
            onToggleFollow={toggleFollowAuthor}
            onToggleLike={toggleLikePost}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No posts in this view yet</Text>
            <Text style={styles.emptySubtitle}>
              {activeTab === 'following'
                ? 'Follow farmers and experts in For You to see their updates here.'
                : 'Be the first to start a discussion with the Agrochord community.'}
            </Text>
          </View>
        }
      />
    </View>
  );
}

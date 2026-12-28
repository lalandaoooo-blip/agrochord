import type {
  CommunityFeedTab,
  CommunityPostKind,
  CommunitySortOption,
} from '@agrochord/types';
import { useQuery } from '@tanstack/react-query';
import { Link, createFileRoute } from '@tanstack/react-router';
import { Heart, MessageSquare, Plus, X } from 'lucide-react';
import { type FormEvent, useMemo, useState } from 'react';
import { AppShell } from '~/components/shell/app-shell';
import { fetchWebAuthSession } from '~/services/api-client';
import { WEB_QUERY_KEYS } from '~/services/query-keys';
import {
  COMMUNITY_CATEGORIES,
  COMMUNITY_LINKABLE_ASSETS,
  WEB_CURRENT_MEMBER_ID,
  useWebCommunityStore,
} from '~/stores/use-web-community-store';
import { resolveWebAssetImageUrl } from '~/utils/asset-images';

const FEED_TABS: readonly { key: CommunityFeedTab; label: string }[] = [
  { key: 'for_you', label: 'For You' },
  { key: 'following', label: 'Following' },
  { key: 'experts', label: 'Experts' },
];

export const Route = createFileRoute('/community')({
  component: CommunityPage,
});

function CommunityPage() {
  const [activeTab, setActiveTab] = useState<CommunityFeedTab>('for_you');
  const [sortOption, setSortOption] = useState<CommunitySortOption>('latest');
  const [composerOpen, setComposerOpen] = useState(false);
  const [postKind, setPostKind] = useState<CommunityPostKind>('update');
  const [postCategory, setPostCategory] = useState(
    COMMUNITY_CATEGORIES[0] ?? 'Livestock',
  );
  const [postTitle, setPostTitle] = useState('');
  const [postBody, setPostBody] = useState('');
  const [linkedAssetId, setLinkedAssetId] = useState('');

  const authors = useWebCommunityStore((state) => state.authors);
  const posts = useWebCommunityStore((state) => state.posts);
  const toggleLikePost = useWebCommunityStore((state) => state.toggleLikePost);
  const toggleFollowAuthor = useWebCommunityStore(
    (state) => state.toggleFollowAuthor,
  );
  const addCommunityPost = useWebCommunityStore(
    (state) => state.addCommunityPost,
  );

  const sessionQuery = useQuery({
    queryKey: WEB_QUERY_KEYS.session,
    queryFn: fetchWebAuthSession,
    staleTime: 60_000,
  });

  const feedRows = useMemo(() => {
    const authorById = new Map(authors.map((author) => [author.id, author]));
    const filtered = posts
      .map((post) => {
        const author = authorById.get(post.authorId) ?? authors[0];
        if (!author) {
          return null;
        }
        if (
          activeTab === 'following' &&
          !author.isFollowing &&
          author.id !== WEB_CURRENT_MEMBER_ID
        ) {
          return null;
        }
        if (activeTab === 'experts' && author.role !== 'expert') {
          return null;
        }
        return { post, author };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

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
  }, [activeTab, authors, posts, sortOption]);

  const handlePublishPost = (formEvent: FormEvent<HTMLFormElement>) => {
    formEvent.preventDefault();
    if (!postTitle.trim() || !postBody.trim()) {
      return;
    }
    addCommunityPost({
      kind: postKind,
      category: postCategory,
      title: postTitle,
      body: postBody,
      linkedAssetId: linkedAssetId || undefined,
    });
    setPostTitle('');
    setPostBody('');
    setLinkedAssetId('');
    setComposerOpen(false);
  };

  return (
    <AppShell pageTitle="Community" session={sessionQuery.data}>
      <div className="page-container narrow-container">
        <div className="card-header-row">
          <div className="chip-strip">
            {FEED_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`filter-chip ${activeTab === tab.key ? 'filter-chip-active' : ''}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              setSortOption((current) =>
                current === 'latest' ? 'popular' : 'latest',
              )
            }
            className="secondary-pill-btn"
          >
            {sortOption === 'latest' ? 'Latest first' : 'Most liked'}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setComposerOpen(true)}
          className="surface-card composer-bar-btn"
        >
          <span className="muted-copy">
            Share an update or ask a question...
          </span>
          <span className="shop-add-circle-btn">
            <Plus size={17} />
          </span>
        </button>

        <div className="section-stack">
          {feedRows.length === 0 ? (
            <div className="empty-state-card">
              <h2 className="empty-state-title">No posts in this view yet</h2>
              <p className="empty-state-copy">
                Follow farmers and experts in For You to see their updates here.
              </p>
            </div>
          ) : (
            feedRows.map(({ post, author }) => (
              <article key={post.id} className="surface-card section-stack">
                <div className="card-header-row">
                  <div className="card-inline-header">
                    <span
                      className="community-avatar-dot"
                      style={{ backgroundColor: author.avatarTint }}
                    >
                      {author.initials}
                    </span>
                    <div>
                      <strong>{author.displayName}</strong>
                      <p className="small-muted-copy">
                        {author.locationLabel} · {post.createdAtLabel}
                      </p>
                    </div>
                  </div>
                  {author.id !== WEB_CURRENT_MEMBER_ID ? (
                    <button
                      type="button"
                      onClick={() => toggleFollowAuthor(author.id)}
                      className={`filter-chip ${author.isFollowing ? 'filter-chip-active' : ''}`}
                    >
                      {author.isFollowing ? 'Following' : 'Follow'}
                    </button>
                  ) : null}
                </div>

                <div>
                  <span className="tag-pill">{post.category}</span>
                  <h3 className="community-post-title">{post.title}</h3>
                  <p className="muted-copy">{post.body}</p>
                </div>

                {post.imageKey ? (
                  <img
                    src={resolveWebAssetImageUrl(post.imageKey)}
                    alt={post.title}
                    className="community-post-image"
                  />
                ) : null}

                <div className="card-header-row">
                  <div className="card-inline-header">
                    <button
                      type="button"
                      onClick={() => toggleLikePost(post.id)}
                      className={`post-action-btn ${post.isLiked ? 'post-action-btn-liked' : ''}`}
                    >
                      <Heart
                        size={16}
                        fill={post.isLiked ? 'currentColor' : 'none'}
                      />
                      <span className="tabular-nums">{post.likesCount}</span>
                    </button>
                    <span className="post-action-btn">
                      <MessageSquare size={16} />
                      <span className="tabular-nums">{post.comments.length}</span>
                    </span>
                  </div>

                  {post.linkedAsset ? (
                    <Link
                      to="/asset/$slug"
                      params={{ slug: post.linkedAsset.assetId }}
                      className="tag-pill"
                    >
                      {post.linkedAsset.name}
                    </Link>
                  ) : null}
                </div>
              </article>
            ))
          )}
        </div>
      </div>

      {composerOpen ? (
        <div
          className="web-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setComposerOpen(false)}
        >
          <div
            className="web-modal-card"
            onClick={(clickEvent) => clickEvent.stopPropagation()}
          >
            <div className="card-header-row">
              <h3 className="card-title">New Post</h3>
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="modal-close-icon-btn"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handlePublishPost} className="section-stack">
              <div className="segmented-tabs">
                <button
                  type="button"
                  onClick={() => setPostKind('update')}
                  className={`segmented-tab-btn ${postKind === 'update' ? 'segmented-tab-btn-active' : ''}`}
                >
                  Farm Update
                </button>
                <button
                  type="button"
                  onClick={() => setPostKind('question')}
                  className={`segmented-tab-btn ${postKind === 'question' ? 'segmented-tab-btn-active' : ''}`}
                >
                  Ask Question
                </button>
              </div>

              <div className="chip-strip">
                {COMMUNITY_CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setPostCategory(category)}
                    className={`filter-chip ${postCategory === category ? 'filter-chip-active' : ''}`}
                  >
                    {category}
                  </button>
                ))}
              </div>

              <input
                value={postTitle}
                onChange={(changeEvent) =>
                  setPostTitle(changeEvent.target.value)
                }
                placeholder="Post title"
                className="standalone-input"
              />
              <textarea
                rows={4}
                value={postBody}
                onChange={(changeEvent) =>
                  setPostBody(changeEvent.target.value)
                }
                placeholder="Share your update or question..."
                className="standalone-textarea"
              />

              <select
                value={linkedAssetId}
                onChange={(changeEvent) =>
                  setLinkedAssetId(changeEvent.target.value)
                }
                className="standalone-input"
                aria-label="Link an asset"
              >
                <option value="">Optional: Link an asset</option>
                {COMMUNITY_LINKABLE_ASSETS.map((asset) => (
                  <option key={asset.assetId} value={asset.assetId}>
                    {asset.name}
                  </option>
                ))}
              </select>

              <button
                type="submit"
                className="primary-pill-btn full-width-btn"
              >
                Publish
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}

import type {
  CommunityAuthor,
  CommunityComment,
  CommunityMemberRole,
  CommunityPost,
  CreateCommunityPostInput,
  VerificationStatus,
} from '@agrochord/types';
import { create } from 'zustand';
import {
  CURRENT_MEMBER_ID,
  INITIAL_COMMUNITY_AUTHORS,
  INITIAL_COMMUNITY_POSTS,
} from '@/data/community-seed';

interface CommunityState {
  authors: readonly CommunityAuthor[];
  posts: readonly CommunityPost[];
  toggleFollowAuthor: (authorId: string) => void;
  toggleLikePost: (postId: string) => void;
  toggleLikeComment: (postId: string, commentId: string) => void;
  addComment: (postId: string, body: string) => void;
  createPost: (input: CreateCommunityPostInput) => string;
}

export function resolveMemberRole(
  author: CommunityAuthor,
  farmerVerificationStatus: VerificationStatus,
): CommunityMemberRole {
  if (
    author.id === CURRENT_MEMBER_ID &&
    farmerVerificationStatus === 'verified'
  ) {
    return 'verified_farmer';
  }
  return author.role;
}

export function formatCompactCount(value: number): string {
  if (value >= 1000) {
    const scaled = value / 1000;
    const rounded = Number.isInteger(scaled)
      ? scaled.toFixed(0)
      : scaled.toFixed(1).replace(/\.0$/, '');
    return `${rounded}K`;
  }
  return String(value);
}

export const useCommunityStore = create<CommunityState>((set) => ({
  authors: INITIAL_COMMUNITY_AUTHORS,
  posts: INITIAL_COMMUNITY_POSTS,

  toggleFollowAuthor: (authorId) =>
    set((state) => ({
      authors: state.authors.map((author) => {
        if (author.id !== authorId || author.id === CURRENT_MEMBER_ID) {
          return author;
        }
        const nextFollowing = !author.isFollowing;
        return {
          ...author,
          isFollowing: nextFollowing,
          followersCount: nextFollowing
            ? author.followersCount + 1
            : Math.max(0, author.followersCount - 1),
        };
      }),
    })),

  toggleLikePost: (postId) =>
    set((state) => ({
      posts: state.posts.map((post) => {
        if (post.id !== postId) {
          return post;
        }
        const nextLiked = !post.isLiked;
        return {
          ...post,
          isLiked: nextLiked,
          likesCount: nextLiked
            ? post.likesCount + 1
            : Math.max(0, post.likesCount - 1),
        };
      }),
    })),

  toggleLikeComment: (postId, commentId) =>
    set((state) => ({
      posts: state.posts.map((post) => {
        if (post.id !== postId) {
          return post;
        }
        return {
          ...post,
          comments: post.comments.map((comment) => {
            if (comment.id !== commentId) {
              return comment;
            }
            const nextLiked = !comment.isLiked;
            return {
              ...comment,
              isLiked: nextLiked,
              likesCount: nextLiked
                ? comment.likesCount + 1
                : Math.max(0, comment.likesCount - 1),
            };
          }),
        };
      }),
    })),

  addComment: (postId, body) => {
    const trimmed = body.trim();
    if (!trimmed) {
      return;
    }

    const newComment: CommunityComment = {
      id: `comment-${Date.now()}`,
      authorId: CURRENT_MEMBER_ID,
      body: trimmed,
      createdAtLabel: 'Just now',
      likesCount: 0,
      isLiked: false,
    };

    set((state) => ({
      posts: state.posts.map((post) => {
        if (post.id !== postId) {
          return post;
        }
        return {
          ...post,
          comments: [newComment, ...post.comments],
        };
      }),
    }));
  },

  createPost: (input) => {
    const trimmedBody = input.body.trim();
    const postId = `community-${Date.now()}`;
    const tags: string[] = [];

    if (input.linkedAsset) {
      tags.push(input.linkedAsset.name);
    }
    if (input.category && !tags.includes(input.category)) {
      tags.push(input.category);
    }

    const createdPost: CommunityPost = {
      id: postId,
      kind: input.kind,
      authorId: CURRENT_MEMBER_ID,
      title: input.kind === 'question' ? trimmedBody : undefined,
      body: trimmedBody,
      category: input.category,
      tags,
      imageKey: input.imageKey,
      linkedAsset: input.linkedAsset,
      createdAtLabel: 'Just now',
      createdTimestampMs: Date.now(),
      likesCount: 0,
      isLiked: false,
      comments: [],
    };

    set((state) => ({
      posts: [createdPost, ...state.posts],
    }));

    return postId;
  },
}));

export type CommunityMemberRole = 'investor' | 'verified_farmer' | 'expert';

export type CommunityFeedTab = 'for_you' | 'following' | 'experts';

export type CommunityPostKind = 'update' | 'question';

export type CommunitySortOption = 'latest' | 'popular';

export type CommunityImageKey =
  | 'asset-layer-hens'
  | 'asset-maize'
  | 'featured-cattle'
  | 'asset-fish-farming'
  | 'asset-farmland'
  | 'holding-cattle-herd';

export interface CommunityAuthor {
  id: string;
  displayName: string;
  initials: string;
  avatarTint: string;
  role: CommunityMemberRole;
  bio: string;
  locationLabel: string;
  followersCount: number;
  followingCount: number;
  isFollowing: boolean;
}

export interface CommunityLinkedAsset {
  assetId: string;
  name: string;
  changePercent: number;
  imageKey: CommunityImageKey;
}

export interface CommunityComment {
  id: string;
  authorId: string;
  body: string;
  createdAtLabel: string;
  likesCount: number;
  isLiked: boolean;
  isBestAnswer?: boolean;
}

export interface CommunityPost {
  id: string;
  kind: CommunityPostKind;
  authorId: string;
  title?: string;
  body: string;
  category?: string;
  tags: readonly string[];
  imageKey?: CommunityImageKey;
  linkedAsset?: CommunityLinkedAsset;
  createdAtLabel: string;
  createdTimestampMs: number;
  likesCount: number;
  isLiked: boolean;
  comments: readonly CommunityComment[];
}

export interface CreateCommunityPostInput {
  kind: CommunityPostKind;
  body: string;
  category?: string;
  imageKey?: CommunityImageKey;
  linkedAsset?: CommunityLinkedAsset;
}

import type {
  CommunityAuthor,
  CommunityImageKey,
  CommunityPost,
  CommunityPostKind,
} from '@agrochord/types';
import { create } from 'zustand';

export const COMMUNITY_CATEGORIES: readonly string[] = [
  'Livestock',
  'Crops',
  'Poultry',
  'Plantations',
  'Farm Health',
  'Market Tips',
];

export const COMMUNITY_LINKABLE_ASSETS: readonly {
  assetId: string;
  name: string;
  changePercent: number;
  imageKey: string;
}[] = [
  {
    assetId: 'layer-hens',
    name: 'Layer Hen',
    changePercent: 2.1,
    imageKey: 'asset-layer-hens',
  },
  {
    assetId: 'maize',
    name: 'Maize',
    changePercent: 3.5,
    imageKey: 'asset-maize',
  },
  {
    assetId: 'cattle',
    name: 'Premium Cattle',
    changePercent: 4.8,
    imageKey: 'featured-cattle',
  },
  {
    assetId: 'goat',
    name: 'Goat',
    changePercent: 3.2,
    imageKey: 'holding-cattle-herd',
  },
  {
    assetId: 'catfish',
    name: 'Catfish',
    changePercent: 0.9,
    imageKey: 'asset-fish-farming',
  },
];

export const WEB_CURRENT_MEMBER_ID = 'member-current-user';

const INITIAL_AUTHORS: readonly CommunityAuthor[] = [
  {
    id: 'member-chinedu',
    displayName: 'Chinedu O.',
    initials: 'CO',
    avatarTint: '#1E6B40',
    role: 'verified_farmer',
    bio: 'Agri enthusiast focused on modern poultry and sustainable farming.',
    locationLabel: 'Enugu, NG',
    followersCount: 12400,
    followingCount: 8,
    isFollowing: true,
  },
  {
    id: 'member-amaka',
    displayName: 'Dr. Amaka',
    initials: 'DA',
    avatarTint: '#103D2B',
    role: 'expert',
    bio: 'Livestock veterinarian and herd health advisor for partner farms.',
    locationLabel: 'Abuja, NG',
    followersCount: 8600,
    followingCount: 14,
    isFollowing: true,
  },
  {
    id: 'member-tunde',
    displayName: 'Tunde A.',
    initials: 'TA',
    avatarTint: '#8A5A00',
    role: 'expert',
    bio: 'Agronomist specializing in cereal crops and seasonal timing.',
    locationLabel: 'Ibadan, NG',
    followersCount: 9420,
    followingCount: 19,
    isFollowing: false,
  },
  {
    id: WEB_CURRENT_MEMBER_ID,
    displayName: 'You',
    initials: 'AG',
    avatarTint: '#278052',
    role: 'investor',
    bio: 'Agrochord investor exploring livestock, crops, and farmland.',
    locationLabel: 'Nigeria',
    followersCount: 12,
    followingCount: 2,
    isFollowing: false,
  },
];

const INITIAL_POSTS: readonly CommunityPost[] = [
  {
    id: 'post-layer-update',
    authorId: 'member-chinedu',
    kind: 'update',
    category: 'Poultry',
    title: 'Steady egg output from Enugu Farm A this week',
    body: 'Layer hen feed conversion improved after switching to our balanced morning ration. Weekly egg crates are going straight into the Farm Shop.',
    tags: ['poultry', 'eggs'],
    createdAtLabel: '2h ago',
    createdTimestampMs: Date.now() - 2 * 60 * 60 * 1000,
    likesCount: 48,
    comments: [],
    isLiked: false,
    imageKey: 'asset-layer-hens',
    linkedAsset: {
      assetId: 'layer-hens',
      name: 'Layer Hen',
      changePercent: 2.1,
      imageKey: 'asset-layer-hens',
    },
  },
  {
    id: 'post-cattle-vet-tip',
    authorId: 'member-amaka',
    kind: 'update',
    category: 'Farm Health',
    title: 'Seasonal deworming checklist before rainy season',
    body: 'Partner cattle and goat units finished routine checkups this week. Clean water troughs and dry bedding remain the highest-leverage protection for weight gain.',
    tags: ['livestock', 'health'],
    createdAtLabel: '5h ago',
    createdTimestampMs: Date.now() - 5 * 60 * 60 * 1000,
    likesCount: 74,
    comments: [],
    isLiked: true,
    imageKey: 'featured-cattle',
    linkedAsset: {
      assetId: 'cattle',
      name: 'Premium Cattle',
      changePercent: 4.8,
      imageKey: 'featured-cattle',
    },
  },
  {
    id: 'post-maize-question',
    authorId: 'member-tunde',
    kind: 'question',
    category: 'Crops',
    title: 'How are you mixing crops on a Standard Land plan?',
    body: 'With 10 land units available, splitting 6 LU into maize and 4 LU into shorter-cycle vegetables helps smooth cash flow across the season. What mix works best for you?',
    tags: ['crops', 'maize'],
    createdAtLabel: '1d ago',
    createdTimestampMs: Date.now() - 24 * 60 * 60 * 1000,
    likesCount: 31,
    comments: [],
    isLiked: false,
    linkedAsset: {
      assetId: 'maize',
      name: 'Maize',
      changePercent: 3.5,
      imageKey: 'asset-maize',
    },
  },
];

interface AddCommunityPostInput {
  kind: CommunityPostKind;
  category: string;
  title: string;
  body: string;
  linkedAssetId?: string;
}

interface WebCommunityStoreState {
  authors: readonly CommunityAuthor[];
  posts: readonly CommunityPost[];
  toggleLikePost: (postId: string) => void;
  toggleFollowAuthor: (authorId: string) => void;
  addCommunityPost: (input: AddCommunityPostInput) => void;
}

export const useWebCommunityStore = create<WebCommunityStoreState>((set) => ({
  authors: INITIAL_AUTHORS,
  posts: INITIAL_POSTS,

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
          likesCount: Math.max(0, post.likesCount + (nextLiked ? 1 : -1)),
        };
      }),
    })),

  toggleFollowAuthor: (authorId) =>
    set((state) => ({
      authors: state.authors.map((author) => {
        if (author.id !== authorId) {
          return author;
        }
        const nextFollowing = !author.isFollowing;
        return {
          ...author,
          isFollowing: nextFollowing,
          followersCount: Math.max(
            0,
            author.followersCount + (nextFollowing ? 1 : -1),
          ),
        };
      }),
    })),

  addCommunityPost: (input) =>
    set((state) => {
      const linked = input.linkedAssetId
        ? COMMUNITY_LINKABLE_ASSETS.find(
            (candidate) => candidate.assetId === input.linkedAssetId,
          )
        : undefined;
      const newPost: CommunityPost = {
        id: `post-web-${Date.now()}`,
        authorId: WEB_CURRENT_MEMBER_ID,
        kind: input.kind,
        category: input.category,
        title: input.title.trim(),
        body: input.body.trim(),
        tags: [],
        createdAtLabel: 'Just now',
        createdTimestampMs: Date.now(),
        likesCount: 0,
        comments: [],
        isLiked: false,
        ...(linked
          ? {
              linkedAsset: {
                assetId: linked.assetId,
                name: linked.name,
                changePercent: linked.changePercent,
                imageKey: linked.imageKey as CommunityImageKey,
              },
            }
          : {}),
      };
      return {
        posts: [newPost, ...state.posts],
      };
    }),
}));

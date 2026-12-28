export type AppTab = 'feed' | 'explore' | 'messages' | 'activity' | 'profile';

export type PostCategory =
  | 'All'
  | 'Photography'
  | 'Design'
  | 'Travel'
  | 'Food'
  | 'City';

export interface UserProfile {
  id: string;
  name: string;
  handle: string;
  bio: string;
  location: string;
  avatarUrl?: string;
  avatarBg: string;
  avatarInitials: string;
  followersCount: number;
  followingCount: number;
  verified?: boolean;
}

export interface PostComment {
  id: string;
  authorId: string;
  text: string;
  createdAt: number;
}

export interface SocialPost {
  id: string;
  authorId: string;
  caption: string;
  imageUrl?: string;
  location?: string;
  category: Exclude<PostCategory, 'All'>;
  createdAt: number;
  likes: number;
  isLiked: boolean;
  isSaved: boolean;
  comments: PostComment[];
  shares: number;
}

export interface StoryItem {
  id: string;
  authorId: string;
  imageUrl?: string;
  bgColor: string;
  text: string;
  createdAt: number;
  seen: boolean;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  createdAt: number;
}

export interface Conversation {
  id: string;
  participantId: string;
  unread: number;
  messages: ChatMessage[];
}

export interface NotificationItem {
  id: string;
  type: 'like' | 'comment' | 'follow';
  actorId: string;
  postId?: string;
  text: string;
  createdAt: number;
  read: boolean;
}

export interface VehraState {
  currentUserId: string;
  users: Record<string, UserProfile>;
  followingIds: string[];
  posts: SocialPost[];
  stories: StoryItem[];
  conversations: Conversation[];
  notifications: NotificationItem[];
}

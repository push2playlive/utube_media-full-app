export interface Comment {
  id: string;
  author: string;
  avatar: string;
  text: string;
  likes: number;
  timeAgo: string;
  isCreatorLiked?: boolean;
  replies?: Comment[];
}

export interface Chapter {
  title: string;
  time: number; // in seconds
}

export interface Video {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
  channelName: string;
  channelAvatar: string;
  subscribers: string;
  verified: boolean;
  views: string;
  uploadDate: string;
  likes: number;
  dislikes: number;
  duration: string;
  category: string;
  isLive?: boolean;
  chapters?: Chapter[];
  comments: Comment[];
  progress?: number; // percent watched
  tags?: string[];
}

export interface Short {
  id: string;
  channelName: string;
  channelAvatar: string;
  description: string;
  songTitle: string;
  songCover: string;
  likes: number;
  disliked?: boolean;
  commentsCount: number;
  videoUrl: string;
  isFollowing?: boolean;
  hashtags: string[];
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number; // in seconds
  coverUrl: string;
  audioUrl: string; // fallback preview audios
  lyrics: { time: number; text: string }[];
}

export interface AffiliateNode {
  name: string;
  role: string;
  tier: number;
  earnings: number;
  avatar: string;
  children?: AffiliateNode[];
}

export interface StoreItem {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
  category: 'emote' | 'badge' | 'merch' | 'coin' | 'pass';
  stock?: number;
  rating?: number;
}

export interface LiveGift {
  id: string;
  giftName: string;
  cost: number;
  sender: string;
  avatar: string;
  icon: string;
  timestamp: number;
  tier: 'small' | 'medium' | 'large' | 'crown';
}

export interface ChatMessage {
  id: string;
  sender: string;
  avatar: string;
  message: string;
  isModerator?: boolean;
  isCreator?: boolean;
  gift?: {
    icon: string;
    name: string;
  };
}

export interface PagedNotification {
  id: string;
  type: 'video' | 'gift' | 'affiliate' | 'comment' | 'live' | 'system';
  title: string;
  description: string;
  timeAgo: string;
  isRead: boolean;
  metaUrl?: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'warn' | 'info';
}

export interface VoiceHistoryItem {
  id: string;
  text: string;
  timestamp: string;
  isCommand: boolean;
  commandAction?: string;
}

export interface VideoNote {
  id: string;
  videoId: string;
  text: string;
  time: number; // in seconds
  createdAt: string;
}

export interface ShareLog {
  id: string;
  videoId: string;
  timestamp: string;
  platform: string;
}


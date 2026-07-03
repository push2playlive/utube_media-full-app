export interface VideoChat {
  id: string;
  sender: {
    name: string;
    avatar: string;
    role: 'user' | 'audience' | 'ai' | 'streamer';
    badgeColor?: string;
  };
  content: string;
  timestamp: string;
  videoTime?: number; // timestamp in seconds where this reaction occurred
}

export interface VideoRoom {
  id: string;
  title: string;
  description: string;
  youtubeId: string;
  type: 'long' | 'short';
  category: string;
  author: {
    name: string;
    avatar: string;
    subscribers: string;
    verified: boolean;
  };
  views: string;
  likes: number;
  liveViewers: number;
  tags: string[];
  date: string;
}

export interface StreamPersona {
  name: string;
  avatar: string;
  description: string;
  personality: string;
  color: string;
}

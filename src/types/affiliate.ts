export interface AffiliateProduct {
  id: string;
  title: string;
  description: string;
  price: number;
  commissionRate: number; // e.g. 30 for 30%
  category: string;
  image: string;
  vendor: string;
  rating: number;
  potentialEarnings: number;
}

export interface MarketingCampaign {
  id: string;
  title: string;
  productId: string;
  productTitle: string;
  youtubeId: string;
  customPromoText: string;
  clicks: number;
  conversions: number;
  earnings: number;
  status: 'active' | 'paused' | 'archived';
  dateCreated: string;
}

export interface CommunityStrategy {
  id: string;
  author: {
    name: string;
    avatar: string;
    level: number;
  };
  title: string;
  votes: number;
  replies: number;
  hasVoted?: boolean;
  tag: string;
  content: string;
}

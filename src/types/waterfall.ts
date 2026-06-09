export type WaterfallItemType = 'product' | 'hotSale' | 'brandPick' | 'ad' | 'guessLike' | 'editorPick' | 'podium' | 'activityCard';

export interface PodiumProduct {
  rank: 1 | 2 | 3;
  id: string;
  name: string;
  price: number;
  image: string;
  sales: number;
}

export interface WaterfallItem {
  id: string;
  type: WaterfallItemType;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  imageRatio: number;
  tag?: string;
  tagColor?: string;
  tagBg?: string;
  rank?: number;
  sales?: number;
  rating?: number;
  shopId?: string;
  shopName?: string;
  shopAvatar?: string;
  subtitle?: string;
  likes?: number;
  podiumItems?: PodiumProduct[];
  activityId?: string;
  activityTag?: string;
  activityTitle?: string;
  activitySubtitle?: string;
  activityEndTime?: number;
  activityDiscount?: string;
}

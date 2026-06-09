import { apiClient } from './client';
import type {
  ActivityVo,
  BannerVo,
  ChannelVo,
  CouponTemplateVo,
  MarketingQueryDto,
  PromotionCalculateDto,
  PromotionCalculateVo,
  RankingListVo,
  UserCouponVo,
} from '../types/backend';

export const marketingApi = {
  home() {
    return apiClient.get<Record<string, unknown>>('/app/marketing/home');
  },

  banners() {
    return apiClient.get<BannerVo[]>('/app/marketing/banners');
  },

  channels() {
    return apiClient.get<ChannelVo[]>('/app/marketing/channels');
  },

  activities(query: MarketingQueryDto = {}) {
    return apiClient.post<ActivityVo[]>('/app/marketing/activities', query);
  },

  coupons(query: MarketingQueryDto = {}) {
    return apiClient.post<CouponTemplateVo[]>('/app/marketing/coupons', query);
  },

  receiveCoupon(templateId: string | number) {
    return apiClient.post<void>(`/app/marketing/coupons/${templateId}/receive`);
  },

  myCoupons() {
    return apiClient.get<UserCouponVo[]>('/app/marketing/my-coupons');
  },

  rankings() {
    return apiClient.get<RankingListVo[]>('/app/marketing/rankings');
  },

  calculate(dto: PromotionCalculateDto) {
    return apiClient.post<PromotionCalculateVo>('/app/marketing/calculate', dto);
  },
};

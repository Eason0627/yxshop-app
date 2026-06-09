import { apiClient } from './client';
import type { PageResult, ShopVo } from '../types/backend';

export interface ShopQueryDto {
  keyword?: string;
  status?: string;
  brandShop?: boolean;
  ownerUserId?: string | number;
  pageNum?: number;
  pageSize?: number;
}

export const shopApi = {
  detail(shopId: string | number) {
    return apiClient.get<ShopVo>(`/app/shops/detail/${shopId}`);
  },

  home(shopId: string | number) {
    return apiClient.get<ShopVo>(`/app/shops/${shopId}/home`);
  },

  publicList(query: ShopQueryDto = {}) {
    return apiClient.post<ShopVo[]>('/app/shops/public', query);
  },

  brands(page = 1, size = 20, keyword?: string) {
    const params = new URLSearchParams({
      page: String(page),
      size: String(size),
    });
    if (keyword) params.set('keyword', keyword);
    return apiClient.get<PageResult<ShopVo>>(`/app/brands?${params.toString()}`);
  },

  brandHome(shopId: string | number, productLimit = 12) {
    return apiClient.get<{ shop: ShopVo; products: unknown[]; productCount: number }>(
      `/app/brands/${shopId}?productLimit=${productLimit}`
    );
  },
};

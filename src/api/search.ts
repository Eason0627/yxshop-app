import { apiClient } from './client';
import type { AppProductQueryDto, AppProductVo, PageResult } from '../types/backend';
import type { SearchHistoryVo, SearchHotwordVo, SearchMetaVo } from '../types/search';

export const searchApi = {
  meta() {
    return apiClient.get<SearchMetaVo>('/app/search/meta');
  },

  hotwords() {
    return apiClient.get<SearchHotwordVo[]>('/app/search/hotwords');
  },

  history() {
    return apiClient.get<SearchHistoryVo[]>('/app/search/history');
  },

  products(query: AppProductQueryDto = {}) {
    return apiClient.post<PageResult<AppProductVo>>('/app/search/products', query);
  },
};

import { apiClient } from './client';
import type {
  AppProductQueryDto,
  AppProductVo,
  CategoryVo,
  PageResult,
  ProductCommentDto,
  ProductCommentVo,
  RecommendationQueryDto,
} from '../types/backend';

export const productApi = {
  feed(query: AppProductQueryDto = {}) {
    return apiClient.post<PageResult<AppProductVo>>('/app/products/feed', query);
  },

  detail(productId: string | number) {
    return apiClient.get<AppProductVo>(`/app/products/detail/${productId}`);
  },

  recommendations(query: RecommendationQueryDto = {}) {
    return apiClient.post<PageResult<AppProductVo>>('/app/products/recommendations', query);
  },

  categories() {
    return apiClient.get<CategoryVo[]>('/app/products/categories');
  },

  comments(productId: string | number, pageNum = 1, pageSize = 20) {
    return apiClient.get<PageResult<ProductCommentVo>>(`/app/products/${productId}/comments?pageNum=${pageNum}&pageSize=${pageSize}`);
  },

  addComment(dto: ProductCommentDto) {
    return apiClient.post<ProductCommentVo>('/app/products/comments', dto);
  },
};

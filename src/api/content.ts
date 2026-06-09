import { apiClient } from './client';
import type {
  ContentCommentDto,
  ContentCommentVo,
  ContentPostDto,
  ContentPostVo,
  ContentReviewDto,
  ID,
  PageResult,
  TopicDto,
  TopicVo,
} from '../types/backend';

export const contentApi = {
  discover(query: { topicLimit?: number; activityLimit?: number; brandLimit?: number } = {}) {
    const params = new URLSearchParams();
    params.set('topicLimit', String(query.topicLimit || 12));
    params.set('activityLimit', String(query.activityLimit || 6));
    params.set('brandLimit', String(query.brandLimit || 10));
    return apiClient.get<Record<string, unknown>>(`/app/content/discover?${params.toString()}`);
  },

  feed(query: { page?: number; size?: number; topicId?: ID; type?: string; sortBy?: string } = {}) {
    const params = new URLSearchParams();
    params.set('page', String(query.page || 1));
    params.set('size', String(query.size || 20));
    if (query.topicId !== undefined) params.set('topicId', String(query.topicId));
    if (query.type) params.set('type', query.type);
    if (query.sortBy) params.set('sortBy', query.sortBy);
    return apiClient.get<PageResult<ContentPostVo>>(`/app/content/feed?${params.toString()}`);
  },

  reels(page = 1, size = 20) {
    return apiClient.get<PageResult<ContentPostVo>>(`/app/content/reels?page=${page}&size=${size}`);
  },

  detail(id: ID) {
    return apiClient.get<ContentPostVo>(`/app/content/${id}`);
  },

  publish(dto: ContentPostDto) {
    return apiClient.post<ContentPostVo>('/app/content', dto);
  },

  like(id: ID) {
    return apiClient.put<{ liked: boolean; postId: ID; likeCount: number }>(`/app/content/${id}/like`);
  },

  comments(id: ID, page = 1, size = 20) {
    return apiClient.get<PageResult<ContentCommentVo>>(`/app/content/${id}/comments?page=${page}&size=${size}`);
  },

  addComment(id: ID, dto: ContentCommentDto) {
    return apiClient.post<ContentCommentVo>(`/app/content/${id}/comments`, dto);
  },

  mine(page = 1, size = 20) {
    return apiClient.get<PageResult<ContentPostVo>>(`/app/content/mine?page=${page}&size=${size}`);
  },

  review(dto: ContentReviewDto) {
    return apiClient.post<ContentPostVo>('/app/content/admin/review', dto);
  },
};

export const topicApi = {
  list(page = 1, size = 20, sortBy?: string) {
    const params = new URLSearchParams({ page: String(page), size: String(size) });
    if (sortBy) params.set('sortBy', sortBy);
    return apiClient.get<PageResult<TopicVo>>(`/app/topics?${params.toString()}`);
  },

  detail(id: ID) {
    return apiClient.get<TopicVo>(`/app/topics/${id}`);
  },

  create(dto: TopicDto) {
    return apiClient.post<TopicVo>('/app/topics/admin', dto);
  },
};

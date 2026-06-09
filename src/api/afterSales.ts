import { apiClient } from './client';
import type { AfterSalesApplyDto, AfterSalesVo, PageResult } from '../types/backend';

export const afterSalesApi = {
  /** 申请售后（退款/退货退款/换货） */
  apply(dto: AfterSalesApplyDto) {
    return apiClient.post<AfterSalesVo>('/app/after-sales', dto);
  },

  /** 售后列表（当前用户） */
  list(params?: { pageNum?: number; pageSize?: number; status?: string }) {
    return apiClient.post<PageResult<AfterSalesVo>>('/app/after-sales/list', params ?? {});
  },

  /** 售后详情 */
  detail(id: string | number) {
    return apiClient.get<AfterSalesVo>(`/app/after-sales/${id}`);
  },

  /** 取消售后申请 */
  cancel(id: string | number) {
    return apiClient.put<AfterSalesVo>(`/app/after-sales/${id}/cancel`);
  },
};

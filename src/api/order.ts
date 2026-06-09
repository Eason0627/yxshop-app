import { apiClient } from './client';
import type { OrderCreateDto, OrderQueryDto, OrderVo, PageResult } from '../types/backend';

export const orderApi = {
  create(dto: OrderCreateDto) {
    return apiClient.post<OrderVo>('/app/orders', dto);
  },

  list(query: OrderQueryDto = {}) {
    return apiClient.post<PageResult<OrderVo>>('/app/orders/list', query);
  },

  detail(orderId: string | number) {
    return apiClient.get<OrderVo>(`/app/orders/${orderId}`);
  },

  cancel(orderId: string | number, reason?: string) {
    const suffix = reason ? `?reason=${encodeURIComponent(reason)}` : '';
    return apiClient.put<OrderVo>(`/app/orders/${orderId}/cancel${suffix}`);
  },

  confirmReceive(orderId: string | number) {
    return apiClient.put<OrderVo>(`/app/orders/${orderId}/confirm-receive`);
  },

  remindShipment(orderId: string | number) {
    return apiClient.post<OrderVo>(`/app/orders/${orderId}/remind-shipment`);
  },
};

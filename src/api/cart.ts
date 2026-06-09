import { apiClient } from './client';
import type { CartItemDto, CartSelectionDto, CartSummaryVo } from '../types/backend';

export const cartApi = {
  list() {
    return apiClient.get<CartSummaryVo>('/app/cart');
  },

  add(dto: CartItemDto) {
    return apiClient.post<CartSummaryVo>('/app/cart', dto);
  },

  update(itemId: string | number, dto: CartItemDto) {
    return apiClient.put<CartSummaryVo>(`/app/cart/${itemId}`, dto);
  },

  selection(dto: CartSelectionDto) {
    return apiClient.put<CartSummaryVo>('/app/cart/selection', dto);
  },

  delete(itemIds: Array<string | number>) {
    return apiClient.delete<CartSummaryVo>('/app/cart', itemIds);
  },

  clearInvalid() {
    return apiClient.delete<CartSummaryVo>('/app/cart/invalid');
  },

  settlement() {
    return apiClient.get<CartSummaryVo>('/app/cart/settlement');
  },
};

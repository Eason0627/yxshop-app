import { apiClient } from './client';
import type { PaymentCreateDto, PaymentVo } from '../types/backend';

export const paymentApi = {
  create(dto: PaymentCreateDto) {
    return apiClient.post<PaymentVo>('/app/payments', dto);
  },

  simulatePay(paymentId: string | number) {
    return apiClient.post<PaymentVo>(`/app/payments/${paymentId}/simulate-pay`);
  },

  detail(paymentId: string | number) {
    return apiClient.get<PaymentVo>(`/app/payments/${paymentId}`);
  },
};

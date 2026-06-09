import { apiClient } from './client';
import type { FulfillmentVo, ID } from '../types/backend';

export const fulfillmentApi = {
  byOrder(orderId: ID) {
    return apiClient.get<FulfillmentVo>(`/app/fulfillment/orders/${orderId}`);
  },
};

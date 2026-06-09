import { apiClient } from './client';
import type {
  CheckinResultVo,
  PageResult,
  PointsAccountVo,
  PointsExchangeDto,
  PointsGoodsVo,
  PointsOrderVo,
  PointsRecordVo,
} from '../types/backend';
import type { CheckinConfigVo, PointsMallMetaVo } from '../types/points';

export const pointsApi = {
  account() {
    return apiClient.get<PointsAccountVo>('/app/points/account');
  },

  records(page = 1, size = 20) {
    return apiClient.get<PageResult<PointsRecordVo>>(`/app/points/records?page=${page}&size=${size}`);
  },

  goods(page = 1, size = 20) {
    return apiClient.get<PageResult<PointsGoodsVo>>(`/app/points/goods?page=${page}&size=${size}`);
  },

  goodsDetail(goodsId: string | number) {
    return apiClient.get<PointsGoodsVo>(`/app/points/goods/${goodsId}`);
  },

  mallMeta() {
    return apiClient.get<PointsMallMetaVo>('/app/points/mall-meta');
  },

  exchange(dto: PointsExchangeDto) {
    return apiClient.post<PointsOrderVo>('/app/points/exchange', dto);
  },

  orders(page = 1, size = 20) {
    return apiClient.get<PageResult<PointsOrderVo>>(`/app/points/orders?page=${page}&size=${size}`);
  },

  checkin() {
    return apiClient.post<CheckinResultVo>('/app/points/checkin');
  },

  todayCheckin() {
    return apiClient.get<CheckinResultVo>('/app/points/checkin/today');
  },

  checkinConfig() {
    return apiClient.get<CheckinConfigVo>('/app/points/checkin/config');
  },
};

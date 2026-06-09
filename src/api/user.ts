import { apiClient } from './client';
import type { AddressVo, TargetDto, TargetVo, UserCenterVo, UserProfileVo } from '../types/backend';

export const userApi = {
  me() {
    return apiClient.get<UserProfileVo>('/app/users/me');
  },

  updateMe(dto: Partial<UserProfileVo>) {
    return apiClient.put<UserProfileVo>('/app/users/me', dto);
  },

  center() {
    return apiClient.get<UserCenterVo>('/app/users/center');
  },

  addresses() {
    return apiClient.get<AddressVo[]>('/app/users/addresses');
  },

  addAddress(dto: Partial<AddressVo>) {
    return apiClient.post<AddressVo>('/app/users/addresses', dto);
  },

  updateAddress(addressId: string | number, dto: Partial<AddressVo>) {
    return apiClient.put<AddressVo>(`/app/users/addresses/${addressId}`, dto);
  },

  deleteAddress(addressId: string | number) {
    return apiClient.delete<void>(`/app/users/addresses/${addressId}`);
  },

  setDefaultAddress(addressId: string | number) {
    return apiClient.put<void>(`/app/users/addresses/${addressId}/default`);
  },

  favorites(targetType = 'Product') {
    return apiClient.get<TargetVo[]>(`/app/users/favorites?targetType=${encodeURIComponent(targetType)}`);
  },

  addFavorite(dto: TargetDto) {
    return apiClient.post<void>('/app/users/favorites', dto);
  },

  deleteFavorite(targetType: string, targetId: string | number) {
    return apiClient.delete<void>(`/app/users/favorites/${targetType}/${targetId}`);
  },

  isFavorite(targetType: string, targetId: string | number) {
    return apiClient.get<boolean>(`/app/users/favorites/${targetType}/${targetId}`);
  },

  footprints() {
    return apiClient.get<TargetVo[]>('/app/users/footprints');
  },

  addFootprint(dto: TargetDto) {
    return apiClient.post<void>('/app/users/footprints', dto);
  },

  clearFootprints() {
    return apiClient.delete<void>('/app/users/footprints');
  },
};

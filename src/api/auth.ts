import { apiClient, clearToken, setToken } from './client';
import type {
  BindPhoneDto,
  LoginDto,
  LoginVo,
  PasswordChangeDto,
  PasswordResetDto,
  RegisterDto,
  SendCodeDto,
} from '../types/backend';

export const authApi = {
  async login(dto: LoginDto) {
    const session = await apiClient.post<LoginVo>('/app/auth/login', dto);
    if (session.token) setToken(session.token);
    return session;
  },

  async adminLogin(dto: LoginDto) {
    const session = await apiClient.post<LoginVo>('/app/auth/admin/login', dto);
    if (session.token) setToken(session.token);
    return session;
  },

  async register(dto: RegisterDto) {
    const session = await apiClient.post<LoginVo>('/app/auth/register', dto);
    if (session.token) setToken(session.token);
    return session;
  },

  sendCode(dto: SendCodeDto) {
    return apiClient.post<void>('/app/auth/send-code', dto);
  },

  resetPassword(dto: PasswordResetDto) {
    return apiClient.put<void>('/app/auth/reset-password', dto);
  },

  changePassword(dto: PasswordChangeDto) {
    return apiClient.put<void>('/app/auth/change-password', dto);
  },

  bindPhone(dto: BindPhoneDto) {
    return apiClient.put<void>('/app/auth/bind-phone', dto);
  },

  check() {
    return apiClient.get<string | number>('/app/auth/check');
  },

  async logout() {
    try {
      await apiClient.post<void>('/app/auth/logout');
    } finally {
      clearToken();
    }
  },
};

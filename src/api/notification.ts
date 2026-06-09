import { apiClient, getToken } from './client';
import type { NotificationSummaryVo, NotificationVo } from '../types/backend';

const HTTP_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/$/, '');
const WS_BASE_URL = (import.meta.env.VITE_WS_BASE_URL || HTTP_BASE_URL.replace(/^http/i, 'ws')).replace(/\/$/, '');

export interface NotificationSocketPayload<T = unknown> {
  type: string;
  data: T;
}

export function createNotificationSocket(
  onMessage: (payload: NotificationSocketPayload) => void,
  onStatus?: (status: 'open' | 'close' | 'error') => void,
) {
  const token = getToken();
  if (!token) return null;

  const socket = new WebSocket(`${WS_BASE_URL}/ws/notifications?token=${encodeURIComponent(token)}`);
  let pingTimer: ReturnType<typeof setInterval> | undefined;

  socket.onopen = () => {
    onStatus?.('open');
    pingTimer = setInterval(() => {
      if (socket.readyState === WebSocket.OPEN) socket.send('ping');
    }, 30000);
  };

  socket.onmessage = (event) => {
    try {
      const payload = JSON.parse(event.data) as NotificationSocketPayload;
      if (payload.type !== 'pong' && payload.type !== 'connected') {
        onMessage(payload);
      }
    } catch {
      // 非 JSON 消息忽略，后端当前只约定 JSON 推送和 ping/pong。
    }
  };

  socket.onerror = () => onStatus?.('error');
  socket.onclose = () => {
    if (pingTimer) clearInterval(pingTimer);
    onStatus?.('close');
  };

  return socket;
}

export const notificationApi = {
  list() {
    return apiClient.get<NotificationVo[]>('/app/notifications');
  },

  summary() {
    return apiClient.get<NotificationSummaryVo>('/app/notifications/summary');
  },

  getById(id: string | number) {
    return apiClient.get<NotificationVo>(`/app/notifications/${id}`);
  },

  read(id: string | number) {
    return apiClient.put<string>(`/app/notifications/${id}/read`);
  },

  readAll() {
    return apiClient.put<string>('/app/notifications/read-all');
  },

  delete(id: string | number) {
    return apiClient.delete<string>(`/app/notifications/${id}`);
  },
};

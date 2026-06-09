import { apiClient } from './client';
import type {
  ID,
  PageResult,
  SupportMessageDto,
  SupportTicketDetailVo,
  SupportTicketDto,
  SupportTicketVo,
} from '../types/backend';

export const supportApi = {
  list(page = 1, size = 20, status?: string) {
    const query = new URLSearchParams({
      page: String(page),
      size: String(size),
    });
    if (status) query.set('status', status);
    return apiClient.get<PageResult<SupportTicketVo>>(`/app/support/tickets?${query.toString()}`);
  },

  detail(ticketId: ID) {
    return apiClient.get<SupportTicketDetailVo>(`/app/support/tickets/${ticketId}`);
  },

  create(dto: SupportTicketDto) {
    return apiClient.post<SupportTicketDetailVo>('/app/support/tickets', dto);
  },

  reply(ticketId: ID, dto: SupportMessageDto) {
    return apiClient.post<SupportTicketDetailVo>(`/app/support/tickets/${ticketId}/messages`, dto);
  },

  close(ticketId: ID) {
    return apiClient.put<SupportTicketVo>(`/app/support/tickets/${ticketId}/close`);
  },
};

import { apiClient } from './client';

/**
 * IM message record.
 * REST API responses use `contentText` + ISO `sentAt`.
 * WebSocket push payloads use `content` + formatted `createTime`.
 * The helpers `imText()` and `imTime()` normalise both sources.
 */
export interface ImRecord {
  id: string | number;
  conversationId: string | number;
  messageType: string;
  /** "Customer" | "Admin" | "System" */
  senderType: string;
  senderId?: number | null;
  /** REST API field */
  contentText?: string;
  /** WebSocket push field (alias of contentText) */
  content?: string;
  status?: number;
  /** ISO string from REST, or formatted "yyyy-MM-dd HH:mm:ss" from WS */
  sentAt?: string;
  /** Alias from WS push */
  createTime?: string;
  createdAt?: string;
}

/** Get the display text from an ImRecord regardless of source */
export function imText(r: ImRecord): string {
  return r.contentText ?? r.content ?? '';
}

/** Get a parseable time string from an ImRecord regardless of source */
export function imTime(r: ImRecord): string | undefined {
  return r.sentAt ?? r.createdAt ?? r.createTime;
}

/** Conversation summary returned by GET /app/messages */
export interface ImConversationVo {
  id: string | number;
  conversationType: string;
  name: string;
  avatar: string | null;
  lastMessage: string | null;
  unreadCount: number;
  /** Formatted "yyyy-MM-dd HH:mm:ss" */
  lastMessageTime: string;
}

export interface ImStartResult {
  conversationId: string | number;
  records: ImRecord[];
  total: number;
}

export const imApi = {
  /**
   * Start or resume the customer-service IM conversation for the current user.
   * Creates a conversation if none exists, marks it read, and returns
   * the conversationId plus recent message records.
   */
  startService() {
    return apiClient.post<ImStartResult>('/app/messages/service/start');
  },

  /**
   * Fetch older messages for a conversation (paged, ascending by sentAt).
   */
  getMessages(conversationId: string | number, page = 1, size = 50) {
    return apiClient.get<{ records: ImRecord[]; total: number }>(
      `/app/messages/${conversationId}?page=${page}&size=${size}`,
    );
  },

  /**
   * Send a text message in a conversation.
   */
  send(conversationId: string | number, content: string) {
    return apiClient.post<ImRecord>(`/app/messages/${conversationId}`, {
      contentText: content,
      messageType: 'text',
    });
  },

  /**
   * Mark all messages in a conversation as read.
   */
  markRead(conversationId: string | number) {
    return apiClient.put<unknown>(`/app/messages/${conversationId}/read`);
  },

  /**
   * List the current user's IM conversations.
   */
  list(page = 1, size = 20) {
    return apiClient.get<{ records: ImConversationVo[]; total: number }>(
      `/app/messages?page=${page}&size=${size}`,
    );
  },

  /**
   * Soft-delete a conversation (set status=0, won't appear in list).
   */
  deleteConversation(conversationId: string | number) {
    return apiClient.delete<unknown>(`/app/messages/${conversationId}`);
  },
};

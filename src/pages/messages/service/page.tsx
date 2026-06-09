import { useCallback, useEffect, useRef, useState } from 'react';
import SubPageNavbar from '../../../components/feature/SubPageNavbar';
import { imApi, imText, imTime } from '../../../api/im';
import type { ImRecord } from '../../../api/im';
import { useAuth } from '../../../contexts/AuthContext';

// ── helpers ──────────────────────────────────────────────────────────────────

function parseDate(value?: string | null): Date | null {
  if (!value) return null;
  // Backend returns "yyyy-MM-dd HH:mm:ss"; some browsers reject space separator
  const normalized = value.replace(' ', 'T');
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatTime(value?: string | null) {
  const date = parseDate(value);
  if (!date) return '';
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dateStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round((todayStart.getTime() - dateStart.getTime()) / 86400000);
  const hhmm = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  if (diffDays === 0) return hhmm;
  if (diffDays === 1) return `昨天 ${hhmm}`;
  return `${date.getMonth() + 1}月${date.getDate()}日 ${hhmm}`;
}

function isAdminMsg(record: ImRecord): boolean {
  return record.senderType === 'Admin' || record.senderType === 'System';
}

// ── quick-reply suggestions ───────────────────────────────────────────────────

const QUICK_REPLIES = ['查询物流', '退换货咨询', '商品问题', '优惠活动'];

// ── main component ─────────────────────────────────────────────────────────

export default function ServicePage() {
  const { isLoggedIn } = useAuth();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [convId, setConvId] = useState<string | number | null>(null);
  const convIdRef = useRef<string | number | null>(null);
  const [messages, setMessages] = useState<ImRecord[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Keep ref in sync so WebSocket handler can access latest convId without stale closure
  useEffect(() => { convIdRef.current = convId; }, [convId]);

  // ── Load / start conversation ─────────────────────────────────────────────

  const loadConversation = useCallback(async () => {
    if (!isLoggedIn) return;
    setLoading(true);
    try {
      const data = await imApi.startService();
      setConvId(data.conversationId);
      convIdRef.current = data.conversationId;
      // records are ordered ascending by sentAt from backend
      setMessages(data.records ?? []);
    } catch {
      setMessages([]);
    } finally {
      setLoading(false);
    }
  }, [isLoggedIn]);

  useEffect(() => {
    loadConversation();
  }, [loadConversation]);

  // ── Auto-scroll to bottom ─────────────────────────────────────────────────

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // ── 实时收消息 — 复用 App.tsx 里的全局 NotificationSocketBridge ──────────
  // 不重复建连接，直接监听全局 yxshop:notification window 事件

  useEffect(() => {
    if (!isLoggedIn) return;
    const handler = (e: Event) => {
      const payload = (e as CustomEvent<{ type: string; data: unknown }>).detail;
      if (payload?.type !== 'im.message.new') return;
      const record = payload.data as ImRecord;
      const currentId = convIdRef.current;
      if (!currentId || String(record.conversationId) !== String(currentId)) return;
      setMessages((prev) => {
        const exists = prev.some((m) => String(m.id) === String(record.id));
        return exists ? prev : [...prev, record];
      });
      // 用户正在查看此会话，立即标为已读，避免离开页面后徽标残留
      imApi.markRead(currentId).catch(() => undefined);
    };
    window.addEventListener('yxshop:notification', handler);
    return () => window.removeEventListener('yxshop:notification', handler);
  }, [isLoggedIn]);

  // ── Send message ──────────────────────────────────────────────────────────

  const handleSend = async () => {
    const content = inputValue.trim();
    if (!content || submitting || !convId) return;
    setSubmitting(true);
    // Optimistic UI
    const optimistic: ImRecord = {
      id: `optimistic_${Date.now()}`,
      conversationId: convId,
      messageType: 'text',
      senderType: 'Customer',
      senderId: null,
      contentText: content,
      content,
      status: 1,
      sentAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimistic]);
    setInputValue('');
    try {
      const record = await imApi.send(convId, content);
      // Replace optimistic with real record
      setMessages((prev) =>
        prev.map((m) => (String(m.id) === String(optimistic.id) ? record : m)),
      );
    } catch {
      // Revert optimistic on failure
      setMessages((prev) => prev.filter((m) => String(m.id) !== String(optimistic.id)));
      setInputValue(content);
    } finally {
      setSubmitting(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────

  // ── SubPageNavbar 高度 52px，用 flex 布局代替 fixed 定位 composer ──────────
  // 原因：外层 SubPageTransition 有 willChange:transform，
  // 会创建 stacking context，导致 fixed 定位相对该容器而非 viewport。
  return (
    <div className="fixed inset-0 bg-[#F8F8F8] flex flex-col">
      <SubPageNavbar title="在线客服" />

      {/* SubPageNavbar 是 fixed，需要占位 spacer */}
      <div className="flex-shrink-0 h-[52px]" />

      {/* 消息列表 — flex-1 使其撑满剩余高度并内部滚动 */}
      <div
        className="flex-1 overflow-y-auto px-4 scrollbar-hide"
        style={{ paddingTop: '8px', paddingBottom: '8px', WebkitOverflowScrolling: 'touch' }}
      >
        {/* 欢迎卡片 */}
        <div className="flex justify-center mb-5 mt-2">
          <div className="bg-white rounded-2xl px-5 py-3 text-center shadow-sm max-w-[75%]">
            <div className="w-10 h-10 rounded-full bg-[#FF9500] flex items-center justify-center mx-auto mb-2">
              <i className="ri-customer-service-2-fill text-white text-xl" />
            </div>
            <p className="text-[13px] font-medium text-[#1A1A1A]">在线客服</p>
            <p className="text-[11px] text-[#999] mt-1">有什么问题都可以问我哦 😊</p>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-[#999]">
            <i className="ri-loader-4-line text-3xl animate-spin mb-3" />
            <p className="text-sm">连接客服中...</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isAdmin = isAdminMsg(msg);
            return (
              <div key={String(msg.id)} className={`flex gap-2.5 mb-5 ${isAdmin ? '' : 'flex-row-reverse'}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${isAdmin ? 'bg-[#FF9500]' : 'bg-[#165DFF]'}`}>
                  <i className={`${isAdmin ? 'ri-customer-service-2-fill' : 'ri-user-fill'} text-white text-[18px]`} />
                </div>
                <div className={`flex flex-col gap-1 max-w-[68%] ${isAdmin ? '' : 'items-end'}`}>
                  <div className={`px-4 py-2.5 rounded-2xl ${isAdmin ? 'bg-white text-[#1a1a1a] rounded-tl-sm shadow-sm' : 'bg-[#165DFF] text-white rounded-tr-sm'}`}>
                    <p className="text-[15px] leading-[1.5] whitespace-pre-wrap break-words">{imText(msg)}</p>
                  </div>
                  <span className="text-[11px] text-[#999] px-1">{formatTime(imTime(msg))}</span>
                </div>
              </div>
            );
          })
        )}

        {!loading && messages.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16">
            <i className="ri-chat-3-line text-5xl text-[#DDD] mb-3" />
            <p className="text-sm text-[#666]">暂无消息，请先发送一条消息</p>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Composer — flex 布局末尾，不再依赖 fixed 定位 */}
      <div
        className="flex-shrink-0 bg-white border-t border-[#EBEBEB]"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="flex gap-2 overflow-x-auto scrollbar-hide px-4 pt-2.5 pb-2">
          {QUICK_REPLIES.map((text) => (
            <button key={text} onClick={() => setInputValue(text)}
              className="flex-shrink-0 px-3 py-1 border border-[#E5E5E5] text-[11px] text-[#666] rounded-full whitespace-nowrap active:bg-[#F5F5F5] transition-colors">
              {text}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 px-3 pb-3">
          <textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="有什么可以帮到您？"
            rows={1}
            className="flex-1 min-w-0 px-3 py-2 bg-[#F5F5F5] rounded-2xl text-[13px] text-[#1a1a1a] placeholder:text-[#999] outline-none border-none resize-none leading-5"
            style={{ maxHeight: '80px' }}
          />
          <button
            onClick={handleSend}
            disabled={submitting || !inputValue.trim() || !convId}
            className="flex-shrink-0 w-14 h-9 bg-[#165DFF] text-white text-[13px] font-medium rounded-full active:opacity-90 transition-opacity whitespace-nowrap disabled:opacity-40"
          >
            {submitting ? '...' : '发送'}
          </button>
        </div>
      </div>
    </div>
  );
}

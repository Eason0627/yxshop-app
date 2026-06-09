import { useCallback, useEffect, useRef, useState } from 'react';
import SubPageNavbar from '../../../components/feature/SubPageNavbar';
import { supportApi } from '../../../api';
import type { SupportTicketVo } from '../../../types/backend';

// ── helpers ───────────────────────────────────────────────────────────────────

function parseDate(v?: string) {
  if (!v) return null;
  const d = new Date(v.replace(' ', 'T'));
  return Number.isNaN(d.getTime()) ? null : d;
}

function fmtTime(v?: string) {
  const d = parseDate(v);
  if (!d) return '';
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dateStart = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diff = Math.round((todayStart.getTime() - dateStart.getTime()) / 86400000);
  const hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  if (diff === 0) return hm;
  if (diff === 1) return `昨天 ${hm}`;
  return `${d.getMonth() + 1}月${d.getDate()}日 ${hm}`;
}

function statusLabel(s: string) {
  if (s === 'Replied') return '已回复';
  if (s === 'Closed') return '已关闭';
  return '处理中';
}

function statusColor(s: string): { text: string; bg: string } {
  if (s === 'Replied') return { text: '#165DFF', bg: '#EEF3FF' };
  if (s === 'Closed') return { text: '#999', bg: '#F5F5F5' };
  return { text: '#FF6B00', bg: '#FFF4E6' };
}

// ── types ─────────────────────────────────────────────────────────────────────

interface Reply {
  content: string;
  isAdmin: boolean;
  createTime?: string;
  username?: string;
}

interface TicketDetail extends SupportTicketVo {
  replies?: Reply[];
}

// ── create sheet ──────────────────────────────────────────────────────────────

function CreateSheet({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (ticket: TicketDetail) => void;
}) {
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [priority, setPriority] = useState('Normal');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!subject.trim() || !content.trim() || submitting) return;
    setSubmitting(true);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const raw = await supportApi.create({ subject: subject.trim(), content: content.trim(), priority }) as any;
      onCreated(raw);
    } catch {
      // ignore
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end"
      style={{ background: 'rgba(0,0,0,0.45)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-full bg-white rounded-t-3xl px-4 pt-5"
        style={{ paddingBottom: 'max(24px, env(safe-area-inset-bottom))' }}>
        <div className="w-10 h-1 bg-[#E8E8E8] rounded-full mx-auto mb-5" />
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[16px] font-semibold text-[#1A1A1A]">发起反馈</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full bg-[#F5F5F5] active:bg-[#EBEBEB]">
            <i className="ri-close-line text-[#666] text-lg" />
          </button>
        </div>

        {/* 主题 */}
        <div className="mb-3">
          <label className="text-[12px] text-[#666] mb-1.5 block">反馈主题 <span className="text-[#FF4D4F]">*</span></label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="请简要描述您的问题..."
            maxLength={50}
            className="w-full h-10 px-3 bg-[#F7F8FA] rounded-xl text-[14px] text-[#1A1A1A] placeholder:text-[#C0C0C0] outline-none border-none"
          />
        </div>

        {/* 详情 */}
        <div className="mb-3">
          <label className="text-[12px] text-[#666] mb-1.5 block">问题描述 <span className="text-[#FF4D4F]">*</span></label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="请详细描述您遇到的问题，以便我们更快帮您解决..."
            rows={4}
            className="w-full px-3 py-2.5 bg-[#F7F8FA] rounded-xl text-[14px] text-[#1A1A1A] placeholder:text-[#C0C0C0] outline-none border-none resize-none leading-5"
          />
        </div>

        {/* 类型 */}
        <div className="mb-5">
          <label className="text-[12px] text-[#666] mb-1.5 block">反馈类型</label>
          <div className="flex gap-2">
            {[
              { value: 'Normal', label: '普通' },
              { value: 'High', label: '紧急' },
              { value: 'Low', label: '建议' },
            ].map((p) => (
              <button
                key={p.value}
                onClick={() => setPriority(p.value)}
                className="flex-1 h-9 rounded-xl text-[13px] font-medium border transition-colors"
                style={priority === p.value
                  ? { background: '#FFF4E6', color: '#FF6B00', borderColor: '#FF6B00' }
                  : { background: '#F7F8FA', color: '#666', borderColor: '#F0F0F0' }}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={!subject.trim() || !content.trim() || submitting}
          className="w-full h-[50px] rounded-2xl text-[15px] font-semibold text-white transition-opacity disabled:opacity-40"
          style={{ background: 'linear-gradient(135deg, #FF6B00, #FF8A3D)' }}
        >
          {submitting ? '提交中...' : '提交反馈'}
        </button>
      </div>
    </div>
  );
}

// ── detail panel ──────────────────────────────────────────────────────────────

function DetailPanel({
  ticket,
  onBack,
  onUpdate,
}: {
  ticket: TicketDetail;
  onBack: () => void;
  onUpdate: (t: TicketDetail) => void;
}) {
  const msgEndRef = useRef<HTMLDivElement>(null);
  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState(false);
  const [closing, setClosing] = useState(false);
  const isClosed = ticket.status === 'Closed';

  useEffect(() => {
    msgEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [ticket.replies]);

  const handleReply = async () => {
    const content = replyText.trim();
    if (!content || sending) return;
    setSending(true);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const raw = await supportApi.reply(ticket.id, { content }) as any;
      onUpdate(raw);
      setReplyText('');
    } catch {
      // ignore
    } finally {
      setSending(false);
    }
  };

  const handleClose = async () => {
    if (closing) return;
    setClosing(true);
    try {
      await supportApi.close(ticket.id);
      onUpdate({ ...ticket, status: 'Closed' });
    } catch {
      // ignore
    } finally {
      setClosing(false);
    }
  };

  const sc = statusColor(ticket.status);

  return (
    <div className="fixed inset-0 z-50 bg-[#F8F8F8] flex flex-col">
      {/* header */}
      <div className="flex-shrink-0 flex items-center gap-2 h-[52px] px-4 bg-white border-b border-[#F0F0F0]">
        <button onClick={onBack} className="w-9 h-9 flex items-center justify-center -ml-2 active:opacity-60">
          <i className="ri-arrow-left-line text-[20px] text-[#1A1A1A]" />
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-[14px] font-semibold text-[#1A1A1A] truncate">{ticket.subject}</p>
          <p className="text-[11px] text-[#999]">{ticket.ticketNo}</p>
        </div>
        <span
          className="flex-shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-medium"
          style={{ color: sc.text, background: sc.bg }}
        >
          {statusLabel(ticket.status)}
        </span>
        {!isClosed && (
          <button
            onClick={handleClose}
            disabled={closing}
            className="flex-shrink-0 ml-1 px-2.5 h-7 rounded-full border border-[#E5E7EB] text-[11px] text-[#666] active:bg-[#F5F5F5]"
          >
            关闭
          </button>
        )}
      </div>

      {/* messages */}
      <div
        className="flex-1 overflow-y-auto px-4 py-4 scrollbar-hide"
        style={{ paddingBottom: isClosed ? '60px' : '120px', WebkitOverflowScrolling: 'touch' }}
      >
        {(ticket.replies ?? []).map((msg, i) => {
          const isAdmin = msg.isAdmin;
          return (
            <div key={i} className={`flex gap-2.5 mb-4 ${isAdmin ? '' : 'flex-row-reverse'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${isAdmin ? 'bg-[#FF9500]' : 'bg-[#165DFF]'}`}>
                <i className={`${isAdmin ? 'ri-customer-service-2-fill' : 'ri-user-fill'} text-white text-[15px]`} />
              </div>
              <div className={`flex flex-col gap-1 max-w-[70%] ${isAdmin ? '' : 'items-end'}`}>
                <div className={`px-3.5 py-2.5 rounded-2xl text-[14px] leading-[1.5] whitespace-pre-wrap break-words ${
                  isAdmin ? 'bg-white text-[#1a1a1a] rounded-tl-sm shadow-sm' : 'bg-[#165DFF] text-white rounded-tr-sm'
                }`}>
                  {msg.content}
                </div>
                <span className="text-[10px] text-[#999] px-1">{fmtTime(msg.createTime)}</span>
              </div>
            </div>
          );
        })}
        {(!ticket.replies || ticket.replies.length === 0) && (
          <div className="flex flex-col items-center py-10 text-[#999]">
            <i className="ri-chat-3-line text-4xl text-[#DDD] mb-2" />
            <p className="text-[13px]">暂无消息记录</p>
          </div>
        )}
        <div ref={msgEndRef} />
      </div>

      {/* footer */}
      {isClosed ? (
        <div className="flex-shrink-0 flex items-center justify-center gap-1.5 h-[52px] bg-[#F8F8F8] border-t border-[#EBEBEB] text-[12px] text-[#999]">
          <i className="ri-lock-2-line text-[14px]" />
          <span>工单已关闭</span>
        </div>
      ) : (
        <div
          className="flex-shrink-0 bg-white border-t border-[#EBEBEB]"
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        >
          <div className="flex items-center gap-2 px-3 py-2.5">
            <textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleReply(); } }}
              placeholder="补充说明..."
              rows={1}
              className="flex-1 min-w-0 px-3 py-2 bg-[#F5F5F5] rounded-2xl text-[13px] text-[#1a1a1a] placeholder:text-[#999] outline-none border-none resize-none leading-5"
              style={{ maxHeight: '72px' }}
            />
            <button
              onClick={handleReply}
              disabled={sending || !replyText.trim()}
              className="flex-shrink-0 w-14 h-9 bg-[#165DFF] text-white text-[13px] font-medium rounded-full disabled:opacity-40"
            >
              {sending ? '...' : '发送'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── main page ─────────────────────────────────────────────────────────────────

export default function FeedbackPage() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTicket, setActiveTicket] = useState<TicketDetail | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const res = await supportApi.list(1, 20) as any;
      const records = res?.records ?? res?.list ?? (Array.isArray(res) ? res : []);
      setTickets(records);
    } catch {
      setTickets([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openDetail = async (ticket: SupportTicketVo) => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const raw = await supportApi.detail(ticket.id) as any;
      setActiveTicket(raw);
    } catch {
      setActiveTicket(ticket as TicketDetail);
    }
  };

  const handleCreated = (raw: TicketDetail) => {
    setShowCreate(false);
    setTickets((prev) => [raw, ...prev]);
    setActiveTicket(raw);
  };

  const handleUpdate = (updated: TicketDetail) => {
    setActiveTicket(updated);
    setTickets((prev) =>
      prev.map((t) => String(t.id) === String(updated.id) ? { ...t, ...updated } : t),
    );
  };

  return (
    <div className="min-h-screen bg-[#F8F8F8] flex flex-col relative">
      <SubPageNavbar
        title="我的反馈"
        rightContent={
          <button
            onClick={() => setShowCreate(true)}
            className="w-8 h-8 flex items-center justify-center rounded-full active:bg-[#F5F5F5]"
          >
            <i className="ri-add-line text-[22px] text-[#FF6B00]" />
          </button>
        }
      />

      {/* 列表 */}
      <div className="flex-1 overflow-y-auto px-4 py-3 scrollbar-hide" style={{ paddingTop: '68px', WebkitOverflowScrolling: 'touch' }}>
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-[#999]">
            <i className="ri-loader-4-line text-3xl animate-spin mb-3" />
            <p className="text-sm">加载中...</p>
          </div>
        ) : tickets.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24">
            <i className="ri-feedback-line text-6xl text-[#DDD] mb-4" />
            <p className="text-[15px] font-medium text-[#999] mb-1">暂无反馈记录</p>
            <p className="text-[13px] text-[#C0C0C0] mb-6">遇到问题？点击下方发起反馈</p>
            <button
              onClick={() => setShowCreate(true)}
              className="px-6 h-10 rounded-full text-[14px] font-medium text-white"
              style={{ background: 'linear-gradient(135deg, #FF6B00, #FF8A3D)' }}
            >
              发起反馈
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {tickets.map((ticket) => {
              const sc = statusColor(ticket.status);
              return (
                <button
                  key={ticket.id}
                  onClick={() => openDetail(ticket)}
                  className="w-full bg-white rounded-2xl px-4 py-3.5 text-left active:bg-[#FAFAFA] transition-colors shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <p className="flex-1 text-[14px] font-medium text-[#1A1A1A] leading-snug line-clamp-1">{ticket.subject}</p>
                    <span
                      className="flex-shrink-0 px-2 py-0.5 rounded-full text-[10px] font-medium"
                      style={{ color: sc.text, background: sc.bg }}
                    >
                      {statusLabel(ticket.status)}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#999] line-clamp-1 mb-2.5">
                    {ticket.lastMessage || '暂无消息'}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-[#CCC] font-mono">{ticket.ticketNo}</span>
                    <span className="text-[11px] text-[#CCC]">{fmtTime(ticket.updatedAt || ticket.createdAt)}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 固定"发起"按钮（有列表时显示） */}
      {!loading && tickets.length > 0 && (
        <div
          className="fixed bottom-0 left-0 right-0 px-4 bg-white border-t border-[#F0F0F0]"
          style={{ paddingBottom: 'max(16px, env(safe-area-inset-bottom))' }}
        >
          <button
            onClick={() => setShowCreate(true)}
            className="mt-3 w-full h-11 rounded-2xl text-[14px] font-semibold text-white"
            style={{ background: 'linear-gradient(135deg, #FF6B00, #FF8A3D)' }}
          >
            <i className="ri-add-line mr-1.5" />
            发起新反馈
          </button>
        </div>
      )}

      {/* 工单详情面板（滑入覆盖） */}
      {activeTicket && (
        <DetailPanel
          ticket={activeTicket}
          onBack={() => setActiveTicket(null)}
          onUpdate={handleUpdate}
        />
      )}

      {/* 新建 sheet */}
      {showCreate && (
        <CreateSheet
          onClose={() => setShowCreate(false)}
          onCreated={handleCreated}
        />
      )}
    </div>
  );
}

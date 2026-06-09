import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../../components/feature/Navbar';
import { notificationApi, imApi } from '../../api';
import type { ImConversationVo } from '../../api/im';
import { useAuth } from '../../contexts/AuthContext';
import type { NotificationVo } from '../../types/backend';

// ── 已删除通知的本地缓存 ────────────────────────────────────────
const DELETED_IDS_KEY = 'yx_hidden_notif_ids';

// ── 通知 bizType → 显示元数据（纯通知类型，不含客服会话）──────────
const BIZ_META: Record<string, { name: string; avatar: string }> = {
  SYSTEM: {
    name: '系统通知',
    avatar: '/api/static/images/msg1.jpg',
  },
  LOGISTICS: {
    name: '物流助手',
    avatar: '/api/static/images/msg3.jpg',
  },
  ORDER: {
    name: '订单消息',
    avatar: '/api/static/images/msg5.jpg',
  },
  MARKETING: {
    name: '活动推荐',
    avatar: '/api/static/images/msg4.jpg',
  },
  ANNOUNCE: {
    name: '平台公告',
    avatar: '/api/static/images/msg8.jpg',
  },
};

const SERVICE_AVATAR =
  '/api/static/images/msg2.jpg';

// ── 统一消息视图 ──────────────────────────────────────────────
type MsgView =
  | { kind: 'im'; id: string; conv: ImConversationVo | null; name: string; avatar: string; lastMessage: string; time: string; unread: number; timeMs: number }
  | { kind: 'notif'; id: string; notif: NotificationVo; name: string; avatar: string; lastMessage: string; time: string; unread: number; timeMs: number; groupIds: string[]; bizId?: string };

type TabKey = 'all' | 'notify' | 'chat';

const TABS: { key: TabKey; label: string; icon: string }[] = [
  { key: 'all', label: '全部', icon: 'ri-chat-3-line' },
  { key: 'notify', label: '通知', icon: 'ri-notification-3-line' },
  { key: 'chat', label: '消息', icon: 'ri-customer-service-2-line' },
];

// ── 时间格式化 ────────────────────────────────────────────────
function formatTime(value?: string) {
  if (!value) return '';
  const date = new Date(value.replace(' ', 'T'));
  if (Number.isNaN(date.getTime())) return '';
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dateStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.floor((todayStart.getTime() - dateStart.getTime()) / 86400000);
  if (diffDays === 0) return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  if (diffDays === 1) return '昨天';
  if (diffDays === 2) return '前天';
  if (diffDays <= 7) return `${diffDays}天前`;
  return `${date.getMonth() + 1}月${date.getDate()}日`;
}

function toMs(value?: string) {
  if (!value) return 0;
  const d = new Date(value.replace(' ', 'T'));
  return Number.isNaN(d.getTime()) ? 0 : d.getTime();
}

// ── 单条消息组件（支持左滑操作） ──────────────────────────────

interface MessageItemProps {
  message: MsgView;
  isOpen: boolean;
  onRead: (id: string) => void;
  onDelete: (id: string) => void;
  onClick: (msg: MsgView) => void;
  onSwipeOpen: (id: string) => void;
  onSwipeClose: () => void;
}

function MessageItem({ message, isOpen, onRead, onDelete, onClick, onSwipeOpen, onSwipeClose }: MessageItemProps) {
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const [offsetX, setOffsetX] = useState(0);
  const [removing, setRemoving] = useState(false);
  const isDragging = useRef(false);
  const isHorizontal = useRef(false);
  const moved = useRef(false);
  const ACTION_WIDTH = message.unread > 0 ? 140 : 70;

  // IM 无未读 + 无删除 → 不允许滑动
  const canDelete = message.kind === 'notif';
  const hasReadAction = message.unread > 0;
  const effectiveActionWidth = (!hasReadAction && !canDelete) ? 0 : ACTION_WIDTH;

  useEffect(() => {
    setOffsetX(isOpen ? -effectiveActionWidth : 0);
  }, [effectiveActionWidth, isOpen]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (effectiveActionWidth === 0) return; // nothing to swipe
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    isDragging.current = false;
    isHorizontal.current = false;
    moved.current = false;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (effectiveActionWidth === 0) return;
    const dx = e.touches[0].clientX - touchStartX.current;
    const dy = e.touches[0].clientY - touchStartY.current;
    if (!isHorizontal.current) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dy) >= Math.abs(dx)) return;
      isHorizontal.current = true;
    }
    isDragging.current = true;
    moved.current = true;
    e.stopPropagation();
    if (isOpen) {
      const raw = dx - effectiveActionWidth;
      setOffsetX(Math.min(0, raw > 10 ? Math.min(10, raw * 0.2) : Math.max(-effectiveActionWidth - 20, raw)));
    } else {
      const raw = dx;
      setOffsetX(Math.min(0, raw > 10 ? Math.min(10, raw * 0.15) : Math.max(-effectiveActionWidth - 20, raw)));
    }
  };

  const handleTouchEnd = () => {
    if (!isHorizontal.current) return;
    if (Math.abs(offsetX) > effectiveActionWidth / 2) {
      setOffsetX(-effectiveActionWidth);
      onSwipeOpen(message.id);
    } else {
      setOffsetX(0);
      onSwipeClose();
    }
    isDragging.current = false;
    isHorizontal.current = false;
  };

  const handleClick = () => {
    if (moved.current) { moved.current = false; return; }
    if (isOpen) { setOffsetX(0); onSwipeClose(); return; }
    if (!isDragging.current) onClick(message);
  };

  const handleDeleteWithAnimation = () => {
    onSwipeClose();
    setRemoving(true);
    setTimeout(() => onDelete(message.id), 300);
  };

  const handleReadAction = () => {
    onRead(message.id);
    setOffsetX(0);
    onSwipeClose();
  };

  return (
    <div
      className="relative overflow-hidden"
      data-swipe-lock="true"
      style={{
        maxHeight: removing ? '0px' : '80px',
        opacity: removing ? 0 : 1,
        transition: removing ? 'max-height 0.3s ease, opacity 0.25s ease' : undefined,
        overflow: removing ? 'hidden' : 'visible',
      }}
    >
      {/* 滑出按钮区 */}
      <div className="absolute right-0 top-0 bottom-0 flex items-stretch" style={{ width: `${effectiveActionWidth}px` }}>
        {hasReadAction && (
          <button
            onClick={handleReadAction}
            className="flex-1 flex flex-col items-center justify-center text-white text-xs font-medium gap-0.5 active:brightness-90"
            style={{ background: '#4A90D9' }}
          >
            <i className="ri-mail-open-line text-base" />
            <span>已读</span>
          </button>
        )}
        {canDelete && (
          <button
            onClick={handleDeleteWithAnimation}
            className="flex flex-col items-center justify-center text-white text-xs font-medium gap-0.5 active:brightness-90"
            style={{ background: '#FF4D4F', width: '70px' }}
          >
            <i className="ri-delete-bin-line text-base" />
            <span>删除</span>
          </button>
        )}
      </div>

      {/* 消息内容行 */}
      <div
        className="relative bg-white"
        style={{
          transform: `translateX(${offsetX}px)`,
          transition: isDragging.current ? 'none' : 'transform 250ms cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onClick={handleClick}
      >
        <div className="flex items-center gap-3 px-4 py-3 active:bg-[#F8F8F8] transition-colors">
          <div className="relative flex-shrink-0">
            <img src={message.avatar} alt={message.name} className="w-11 h-11 rounded-full object-cover" />
            {message.unread > 0 && (
              <div className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-[#FF4D4F] rounded-full flex items-center justify-center">
                <span className="text-white text-[10px] font-medium">{message.unread > 99 ? '99+' : message.unread}</span>
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0 text-left">
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-sm font-medium text-[#333333]">{message.name}</h3>
              <span className="text-[10px] text-[#999999] flex-shrink-0 ml-2">{message.time}</span>
            </div>
            <p className="text-xs text-[#999999] line-clamp-1">{message.lastMessage}</p>
          </div>
          <div className="w-4 h-4 flex items-center justify-center flex-shrink-0">
            <i className="ri-arrow-right-s-line text-[#CCC] text-base" />
          </div>
        </div>
      </div>
    </div>
  );
}

// ── 主页面 ──────────────────────────────────────────────────────

export default function MessagesPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isLoggedIn } = useAuth();

  const [notifications, setNotifications] = useState<NotificationVo[]>([]);
  // null = not loaded yet, [] = loaded but no conversation
  const [imConversations, setImConversations] = useState<ImConversationVo[] | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>('all');
  const [showToast, setShowToast] = useState(false);
  const [toastText, setToastText] = useState('');
  const [openMessageId, setOpenMessageId] = useState<string | null>(null);

  // ── 本地删除缓存 ────────────────────────────────────────────
  const getLocalDeletedIds = (): Set<string> => {
    try { const raw = localStorage.getItem(DELETED_IDS_KEY); return raw ? new Set(JSON.parse(raw)) : new Set(); }
    catch { return new Set(); }
  };
  const addLocalDeletedId = (id: string) => {
    try {
      const ids = getLocalDeletedIds(); ids.add(id);
      localStorage.setItem(DELETED_IDS_KEY, JSON.stringify(Array.from(ids).slice(-200)));
    } catch { /* ignore */ }
  };

  // ── 加载数据 ────────────────────────────────────────────────
  const loadNotifications = useCallback(() => {
    const deletedIds = getLocalDeletedIds();
    notificationApi.list().then(list => {
      setNotifications(list.filter(n => !deletedIds.has(String(n.id))));
    }).catch(() => setNotifications([]));
  }, []);

  const loadImConversations = useCallback(() => {
    imApi.list().then(res => setImConversations(res.records ?? []))
      .catch(() => setImConversations([]));
  }, []);

  const loadAll = useCallback(() => {
    if (!isLoggedIn) { setNotifications([]); setImConversations([]); return; }
    loadNotifications();
    loadImConversations();
  }, [isLoggedIn, loadNotifications, loadImConversations]);

  useEffect(() => { loadAll(); }, [loadAll]);

  useEffect(() => {
    if (location.pathname !== '/messages') return;
    loadAll();
  }, [location.pathname, loadAll]);

  // ── 实时推送 — 复用全局 NotificationSocketBridge，不重复建连接 ─────────────
  useEffect(() => {
    if (!isLoggedIn) return;
    const handler = (e: Event) => {
      const payload = (e as CustomEvent<{ type: string; data: unknown }>).detail;
      if (!payload) return;
      if (payload.type === 'notification.new') {
        const n = payload.data as NotificationVo;
        if (!n?.id) return;
        setNotifications(prev => {
          const exists = prev.some(item => item && String(item.id) === String(n.id));
          return exists ? prev : [n, ...prev];
        });
      } else if (payload.type === 'notification.read' || payload.type === 'notification.readAll') {
        loadNotifications();
      } else if (payload.type === 'im.message.new') {
        // 管理员回复了 — 刷新 IM 会话列表（更新最后一条消息 + 未读数）
        loadImConversations();
      }
    };
    window.addEventListener('yxshop:notification', handler);
    return () => window.removeEventListener('yxshop:notification', handler);
  }, [isLoggedIn, loadNotifications, loadImConversations]);

  useEffect(() => {
    const handleNotification = () => { if (isLoggedIn) loadAll(); };
    window.addEventListener('yxshop:notification', handleNotification);
    return () => window.removeEventListener('yxshop:notification', handleNotification);
  }, [isLoggedIn, loadAll]);

  useEffect(() => {
    if (location.pathname !== '/messages') setOpenMessageId(null);
  }, [location.pathname]);

  useEffect(() => { setOpenMessageId(null); }, [activeTab]);

  const showTip = (text: string) => {
    setToastText(text); setShowToast(true);
    setTimeout(() => setShowToast(false), 1500);
  };

  // ── 构建 IM 消息视图 ─────────────────────────────────────────
  // 始终显示"在线客服"这一条，若已有会话则填充真实数据，否则显示引导文案
  const serviceConv = imConversations?.find(c => c.conversationType === 'customer_service') ?? null;
  const imEntry: MsgView = {
    kind: 'im',
    id: 'im_service',
    conv: serviceConv,
    name: '在线客服',
    avatar: SERVICE_AVATAR,
    lastMessage: serviceConv?.lastMessage ?? '有什么问题都可以问我',
    time: serviceConv?.lastMessageTime ? formatTime(serviceConv.lastMessageTime) : '',
    unread: serviceConv?.unreadCount ?? 0,
    timeMs: serviceConv?.lastMessageTime ? toMs(serviceConv.lastMessageTime) : 0,
  };

  // ── 构建通知消息视图（ORDER 类型按 bizId 收敛为一条） ─────────
  const notifViews: MsgView[] = (() => {
    const valid = notifications.filter(Boolean);

    // 将 ORDER 类型通知按 bizId 分组，其余类型每条独立
    const groups = new Map<string, NotificationVo[]>();
    const order: string[] = []; // 保持插入顺序

    for (const n of valid) {
      const bizType = (n.bizType || 'SYSTEM').toUpperCase();
      const key = bizType === 'ORDER' && n.bizId
        ? `ORDER_${n.bizId}`   // 同一订单的所有通知归为一组
        : `NOTIF_${n.id}`;     // 非订单通知独立显示
      if (!groups.has(key)) { groups.set(key, []); order.push(key); }
      groups.get(key)!.push(n);
    }

    return order.map(key => {
      const group = groups.get(key)!;
      // 最新的通知（时间最大）作为摘要
      const latest = group.reduce((a, b) =>
        toMs(a.createdAt) >= toMs(b.createdAt) ? a : b,
      );
      const bizType = (latest.bizType || 'SYSTEM').toUpperCase();
      const meta    = BIZ_META[bizType] ?? BIZ_META['SYSTEM'];
      const unread  = group.filter(n => n.readStatus === 0).length;
      const count   = group.length;

      const bizId = bizType === 'ORDER' && latest.bizId ? String(latest.bizId) : undefined;
      return {
        kind: 'notif' as const,
        id: String(latest.id),
        notif: latest,
        name: meta.name,
        avatar: meta.avatar,
        lastMessage: latest.title || '',
        time: formatTime(latest.createdAt),
        unread,
        timeMs: toMs(latest.createdAt),
        groupIds: group.map(n => String(n.id)),
        bizId,
      };
    });
  })();

  // ── 合并并排序（时间倒序） ────────────────────────────────────
  const allMsgs: MsgView[] = [imEntry, ...notifViews].sort((a, b) => b.timeMs - a.timeMs);

  const getFiltered = (): MsgView[] => {
    if (activeTab === 'notify') return notifViews;
    if (activeTab === 'chat') return [imEntry];
    return allMsgs;
  };

  const getTabUnread = (key: TabKey): number => {
    if (key === 'notify') return notifViews.reduce((s, m) => s + m.unread, 0);
    if (key === 'chat') return imEntry.unread;
    return allMsgs.reduce((s, m) => s + m.unread, 0);
  };

  // ── 操作 ────────────────────────────────────────────────────
  const handleRead = async (id: string) => {
    const msg = allMsgs.find(m => m.id === id);
    if (!msg) return;
    if (msg.kind === 'notif') {
      // 批量已读整组（ORDER 分组可能有多条）
      const ids = msg.groupIds ?? [id];
      await Promise.all(ids.map(gid => notificationApi.read(gid).catch(() => undefined)));
      const idSet = new Set(ids);
      setNotifications(prev => prev.map(n => idSet.has(String(n.id)) ? { ...n, readStatus: 1 } : n));
    } else if (msg.kind === 'im' && msg.conv) {
      await imApi.markRead(msg.conv.id).catch(() => undefined);
      setImConversations(prev => prev?.map(c =>
        String(c.id) === String(msg.conv!.id) ? { ...c, unreadCount: 0 } : c,
      ) ?? prev);
    }
    showTip('已标记为已读');
  };

  const handleDelete = async (id: string) => {
    // Only notifications can be deleted; IM entry is permanent
    setNotifications(prev => prev.filter(n => String(n.id) !== id));
    addLocalDeletedId(id);
    await notificationApi.delete(id).catch(() => undefined);
    showTip('已删除');
  };

  const handleClick = (msg: MsgView) => {
    if (msg.kind === 'im') {
      if (msg.unread > 0 && msg.conv) {
        imApi.markRead(msg.conv.id).catch(() => undefined);
        setImConversations(prev => prev?.map(c =>
          String(c.id) === String(msg.conv!.id) ? { ...c, unreadCount: 0 } : c,
        ) ?? prev);
      }
      navigate('/service');
    } else {
      if (msg.unread > 0) {
        const ids = msg.groupIds ?? [msg.id];
        ids.forEach(gid => notificationApi.read(gid).catch(() => undefined));
        const idSet = new Set(ids);
        setNotifications(prev => prev.map(n => idSet.has(String(n.id)) ? { ...n, readStatus: 1 } : n));
      }
      // ORDER 分组：传 bizId 让详情页展示完整时间线
      const dest = msg.bizId
        ? `/messages/${msg.id}?bizId=${msg.bizId}`
        : `/messages/${msg.id}`;
      navigate(dest);
    }
  };

  const handleReadAll = async () => {
    const hasUnread = allMsgs.some(m => m.unread > 0);
    if (!hasUnread) { showTip('没有未读消息'); return; }
    await notificationApi.readAll().catch(() => undefined);
    setNotifications(prev => prev.map(n => ({ ...n, readStatus: 1 })));
    if (imEntry.unread > 0 && imEntry.conv) {
      await imApi.markRead(imEntry.conv.id).catch(() => undefined);
      setImConversations(prev => prev?.map(c =>
        String(c.id) === String(imEntry.conv!.id) ? { ...c, unreadCount: 0 } : c,
      ) ?? prev);
    }
    showTip('已全部标记为已读');
  };

  const filteredMessages = getFiltered();

  return (
    <div className="w-full h-full flex flex-col bg-[#F5F5F5]">
      <Navbar
        showBack={false}
        showSearch={false}
        showMessage={false}
        title="消息"
        sticky={true}
        rightContent={
          <button onClick={handleReadAll} className="text-xs text-[#999] active:opacity-70 px-1">
            全部已读
          </button>
        }
      />

      <div className="flex-1 flex overflow-hidden">
        {/* 左侧 Tab 栏 */}
        <div className="w-[82px] flex-shrink-0 bg-[#F0F0F0] flex flex-col pt-2 overflow-y-auto scrollbar-hide">
          {TABS.map(tab => {
            const unread = getTabUnread(tab.key);
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`relative flex flex-col items-center justify-center gap-1 py-4 px-2 transition-all ${
                  isActive ? 'bg-white' : 'bg-transparent active:bg-[#E8E8E8]'
                }`}
                style={isActive ? { borderRadius: '12px 0 0 12px', marginRight: '-1px' } : {}}
              >
                {isActive && (
                  <div
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] rounded-r-full bg-[#FF6B00]"
                    style={{ height: '24px' }}
                  />
                )}
                <div className="relative w-6 h-6 flex items-center justify-center">
                  <i className={`${tab.icon} text-lg ${isActive ? 'text-[#FF6B00]' : 'text-[#999]'}`} />
                  {unread > 0 && (
                    <div className="absolute -top-1 -right-1 min-w-[14px] h-[14px] px-0.5 bg-[#FF4D4F] rounded-full flex items-center justify-center">
                      <span className="text-white text-[9px] font-bold leading-none">{unread > 99 ? '99+' : unread}</span>
                    </div>
                  )}
                </div>
                <span
                  className={`text-[10px] font-medium leading-tight text-center ${isActive ? 'text-[#FF6B00]' : 'text-[#999]'}`}
                  style={{ wordBreak: 'keep-all' }}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* 右侧消息列表 */}
        <div className="flex-1 bg-white overflow-y-auto scrollbar-hide">
          {filteredMessages.length > 0 ? (
            <>
              <div className="flex items-center justify-center py-2 bg-[#FAFAFA]">
                <span className="text-[10px] text-[#CCCCCC]">
                  <i className="ri-arrow-left-s-line text-[10px]" /> 左滑可标记已读或删除
                </span>
              </div>
              <div>
                {filteredMessages.map((message, index) => (
                  <div key={message.id}>
                    <MessageItem
                      message={message}
                      isOpen={openMessageId === message.id}
                      onRead={handleRead}
                      onDelete={handleDelete}
                      onClick={handleClick}
                      onSwipeOpen={setOpenMessageId}
                      onSwipeClose={() => setOpenMessageId(null)}
                    />
                    {index < filteredMessages.length - 1 && (
                      <div className="ml-[68px] mr-4 border-b border-[#F5F5F5]" />
                    )}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-24">
              <i className="ri-notification-off-line text-5xl text-[#DDD] mb-3" />
              <p className="text-sm text-[#999]">暂无通知</p>
            </div>
          )}
        </div>
      </div>

      {showToast && (
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[999] bg-black/70 text-white text-sm px-5 py-2.5 rounded-xl backdrop-blur-sm">
          {toastText}
        </div>
      )}
    </div>
  );
}

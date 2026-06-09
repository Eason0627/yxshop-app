import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { pointsApi } from '../../../../api';
import type { PointsAccountVo, PointsOrderVo, PointsRecordVo } from '../../../../types/backend';
import { pageRecords } from '../../../../utils/backendMappers';

type TabType = 'all' | 'earn' | 'spend' | 'orders';

// ── points record ─────────────────────────────────────────────────────────────
interface PointsHistoryItem {
  id: string;
  type: 'earn' | 'spend';
  points: number;
  source: string;
  time: string;
  icon: string;
  color: string;
  note?: string;
}

function toHistoryItem(r: PointsRecordVo): PointsHistoryItem {
  const isEarn = r.changeType === 'Earn' || r.changeType === 'earn';
  return {
    id: String(r.id),
    type: isEarn ? 'earn' : 'spend',
    points: Number(r.points || 0),
    source: r.description || (isEarn ? '积分获取' : '积分消耗'),
    time: r.createdAt || '',
    icon: isEarn ? 'ri-add-circle-line' : 'ri-subtract-line',
    color: isEarn ? '#00B96B' : '#FF6B00',
    note: r.bizType === 'Order' ? `订单号 ${r.bizId || ''}` : r.bizType === 'PointsOrder' ? '积分商城兑换' : undefined,
  };
}

// ── exchange order status ─────────────────────────────────────────────────────
function orderStatusLabel(s?: string) {
  if (!s) return '处理中';
  if (/complete|success|finish/i.test(s)) return '已完成';
  if (/cancel/i.test(s)) return '已取消';
  if (/process|pending/i.test(s)) return '处理中';
  return s;
}
function orderStatusColor(s?: string): { text: string; bg: string } {
  if (!s || /process|pending/i.test(s)) return { text: '#FF6B00', bg: '#FFF4E6' };
  if (/complete|success|finish/i.test(s)) return { text: '#00B96B', bg: '#E8FAF2' };
  return { text: '#999', bg: '#F5F5F5' };
}

// ── date helpers ──────────────────────────────────────────────────────────────
function fmtDate(v?: string) {
  if (!v) return '';
  const d = new Date(v.replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return v;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function fmtTime(v?: string) {
  if (!v) return '';
  const d = new Date(v.replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return '';
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
function dateLabel(v: string) {
  const today = fmtDate(new Date().toISOString());
  const yesterday = fmtDate(new Date(Date.now() - 86400000).toISOString());
  const key = fmtDate(v);
  if (key === today) return '今天';
  if (key === yesterday) return '昨天';
  return key.slice(5).replace('-', '月') + '日';
}

// ── component ─────────────────────────────────────────────────────────────────
export default function PointsDetailPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [account, setAccount] = useState<PointsAccountVo | null>(null);
  const [pointsHistory, setPointsHistory] = useState<PointsHistoryItem[]>([]);
  const [exchangeOrders, setExchangeOrders] = useState<PointsOrderVo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    Promise.all([
      pointsApi.account(),
      pointsApi.records(1, 100),
      pointsApi.orders(1, 50),
    ]).then(([acc, recordsPage, ordersPage]) => {
      if (!mounted) return;
      setAccount(acc);
      setPointsHistory(pageRecords(recordsPage).map(toHistoryItem));
      setExchangeOrders(pageRecords(ordersPage) as PointsOrderVo[]);
    }).catch(() => {
      if (!mounted) return;
      setAccount(null); setPointsHistory([]); setExchangeOrders([]);
    }).finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  const userPoints  = account?.currentPoints ?? 0;
  const totalEarned = account?.totalEarned ?? 0;
  const totalSpent  = account?.totalSpent ?? 0;

  const filteredHistory = useMemo(() => {
    if (activeTab === 'all') return pointsHistory;
    if (activeTab === 'earn') return pointsHistory.filter(i => i.type === 'earn');
    if (activeTab === 'spend') return pointsHistory.filter(i => i.type === 'spend');
    return [];
  }, [activeTab, pointsHistory]);

  // Group by date
  const groupedHistory = useMemo(() => {
    const groups: { date: string; label: string; items: PointsHistoryItem[] }[] = [];
    filteredHistory.forEach(item => {
      const key = fmtDate(item.time);
      const label = item.time ? dateLabel(item.time) : '未知日期';
      let g = groups.find(g => g.date === key);
      if (!g) { g = { date: key, label, items: [] }; groups.push(g); }
      g.items.push(item);
    });
    return groups;
  }, [filteredHistory]);

  const tabs = [
    { key: 'all'    as TabType, label: '全部' },
    { key: 'earn'   as TabType, label: '获取' },
    { key: 'spend'  as TabType, label: '消耗' },
    { key: 'orders' as TabType, label: '兑换记录' },
  ];

  return (
    <div className="fixed inset-0 bg-[#F7F8FA] flex flex-col">
      {/* Navbar */}
      <div className="flex-shrink-0 bg-white border-b border-[#F0F0F0]">
        <div className="flex items-center h-[52px] px-4">
          <button onClick={() => navigate(-1)} className="w-8 h-8 flex items-center justify-center active:opacity-60 mr-2">
            <i className="ri-arrow-left-line text-xl text-[#1A1A1A]" />
          </button>
          <div className="flex-1 flex items-center justify-center">
            <h2 className="text-[16px] font-semibold text-[#1A1A1A]">积分明细</h2>
          </div>
          <div className="w-8" />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide">
        {/* 积分摘要卡片 */}
        <div className="mx-4 mt-4 rounded-2xl overflow-hidden relative h-[120px]">
          <div className="absolute inset-0 bg-gradient-to-br from-[#FFAA5A] via-[#FF8A3D] to-[#FF6B00]" />
          <div className="relative z-10 px-5 py-4 h-full flex flex-col justify-between">
            <div className="flex items-center gap-1.5">
              <i className="ri-copper-coin-line text-[#FFD666] text-base" />
              <span className="text-white/80 text-xs font-medium">当前积分</span>
            </div>
            <div className="flex items-end justify-between">
              <div className="flex items-end gap-1.5">
                <span className="text-white text-[32px] font-bold leading-none">{userPoints.toLocaleString()}</span>
                <span className="text-white/60 text-sm mb-0.5">分</span>
              </div>
              <div className="flex gap-5 text-right">
                <div>
                  <div className="text-white text-sm font-semibold">{totalEarned.toLocaleString()}</div>
                  <div className="text-white/50 text-[10px] mt-0.5">累计获得</div>
                </div>
                <div className="w-px bg-white/20 self-stretch" />
                <div>
                  <div className="text-white text-sm font-semibold">{totalSpent.toLocaleString()}</div>
                  <div className="text-white/50 text-[10px] mt-0.5">已兑换</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab 切换 */}
        <div className="mt-4 bg-white sticky top-0 z-10">
          <div className="flex items-center px-4 pt-3 pb-0 border-b border-[#F5F5F5]">
            {tabs.map(tab => (
              <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                className={`flex-1 pb-3 text-[13px] font-medium transition-all relative whitespace-nowrap ${
                  activeTab === tab.key ? 'text-[#FF6B00]' : 'text-[#666]'
                }`}>
                {tab.label}
                {activeTab === tab.key && (
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[24px] h-[2px] bg-[#FF6B00] rounded-full" />
                )}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <i className="ri-loader-4-line text-3xl text-[#DDD] animate-spin mb-3" />
            <span className="text-[13px] text-[#999]">加载中...</span>
          </div>
        ) : activeTab === 'orders' ? (
          /* ── 兑换记录 ── */
          <div className="mt-3 pb-6">
            {exchangeOrders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 gap-3">
                <i className="ri-shopping-bag-3-line text-5xl text-[#D9D9D9]" />
                <span className="text-[13px] text-[#999]">暂无兑换记录</span>
              </div>
            ) : (
              <div className="space-y-2 px-4">
                {exchangeOrders.map(order => {
                  const sc = orderStatusColor(order.status);
                  return (
                    <div key={String(order.id)} className="bg-white rounded-2xl px-4 py-3.5 shadow-sm">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <p className="flex-1 text-[14px] font-medium text-[#1A1A1A] line-clamp-2 leading-snug">{order.goodsName}</p>
                        <span className="flex-shrink-0 px-2 py-0.5 rounded-full text-[11px] font-medium"
                          style={{ color: sc.text, background: sc.bg }}>
                          {orderStatusLabel(order.status)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[12px] text-[#999]">
                        <span className="font-mono">{order.orderNo}</span>
                        <span>{fmtDate(order.createdAt)} {fmtTime(order.createdAt)}</span>
                      </div>
                      <div className="mt-2 flex items-center gap-3 text-[12px]">
                        <div className="flex items-center gap-1">
                          <i className="ri-copper-coin-line text-[#FAAD14] text-sm" />
                          <span className="font-semibold text-[#1A1A1A]">{(order.pointsAmount || 0).toLocaleString()}</span>
                          <span className="text-[#999]">积分</span>
                        </div>
                        <span className="text-[#E0E0E0]">·</span>
                        <span className="text-[#999]">x{order.quantity || 1}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          /* ── 积分流水记录 ── */
          <div className="mt-3 pb-6">
            {groupedHistory.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 gap-3">
                <i className="ri-inbox-2-line text-5xl text-[#D9D9D9]" />
                <span className="text-[13px] text-[#999]">暂无积分记录</span>
              </div>
            ) : (
              groupedHistory.map(group => (
                <div key={group.date} className="mb-4">
                  <div className="px-4 py-2">
                    <span className="text-[12px] text-[#999] font-medium">{group.label}</span>
                  </div>
                  <div className="bg-white">
                    {group.items.map((item, index) => (
                      <div key={item.id}
                        className={`px-4 py-3.5 flex items-center gap-3 ${
                          index !== group.items.length - 1 ? 'border-b border-[#F0F0F0]' : ''
                        }`}>
                        <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                          style={{ background: `${item.color}15` }}>
                          <i className={`${item.icon} text-lg`} style={{ color: item.color }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[14px] font-medium text-[#1A1A1A]">{item.source}</p>
                          <p className="text-[11px] text-[#999] mt-0.5">
                            {fmtTime(item.time)}
                            {item.note && ` · ${item.note}`}
                          </p>
                        </div>
                        <span className={`text-[16px] font-bold flex-shrink-0 ${item.type === 'earn' ? 'text-[#00B96B]' : 'text-[#1A1A1A]'}`}>
                          {item.type === 'earn' ? '+' : '-'}{item.points}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

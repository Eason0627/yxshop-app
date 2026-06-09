import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SubPageNavbar from '../../../components/feature/SubPageNavbar';
import { userApi } from '../../../api';
import { useAuth } from '../../../contexts/AuthContext';
import type { AppProductVo, TargetVo } from '../../../types/backend';
import { productMainImage } from '../../../utils/backendMappers';

interface FootprintItem {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  date: string;
}

const fmt = (value?: string) => {
  if (!value) return new Date().toISOString().slice(0, 10);
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return new Date().toISOString().slice(0, 10);
  return date.toISOString().slice(0, 10);
};

const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return fmt(d.toISOString());
};

function parseFootprint(item: TargetVo): FootprintItem | null {
  if (item.targetType !== 'Product') return null;
  let product: Partial<AppProductVo> = {};
  if (item.targetSnapshot) {
    try {
      product = JSON.parse(item.targetSnapshot) as Partial<AppProductVo>;
    } catch {
      product = {};
    }
  }
  return {
    id: String(item.targetId),
    name: product.name || '商品',
    price: Number(product.price || 0),
    originalPrice: product.originalPrice === undefined ? undefined : Number(product.originalPrice),
    image: productMainImage(product as AppProductVo),
    date: fmt(item.viewAt || item.createdAt),
  };
}

function formatDateLabel(dateStr: string): string {
  if (dateStr === fmt(new Date().toISOString())) return '今天';
  if (dateStr === daysAgo(1)) return '昨天';
  const d = new Date(dateStr);
  return `${d.getMonth() + 1}月${d.getDate()}日`;
}

function groupByDate(items: FootprintItem[]) {
  const map = new Map<string, FootprintItem[]>();
  items.forEach((item) => {
    if (!map.has(item.date)) map.set(item.date, []);
    map.get(item.date)!.push(item);
  });
  return Array.from(map.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([date, groupItems]) => ({
      date,
      label: formatDateLabel(date),
      items: groupItems,
    }));
}

const TABS = ['商品', '内容', '活动'];

export default function FootprintPage() {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const [footprint, setFootprint] = useState<FootprintItem[]>([]);
  const [isManaging, setIsManaging] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!isLoggedIn) {
      setFootprint([]);
      return;
    }
    let mounted = true;
    userApi.footprints()
      .then((items) => {
        if (!mounted) return;
        setFootprint(items.map(parseFootprint).filter(Boolean) as FootprintItem[]);
      })
      .catch(() => {
        if (mounted) setFootprint([]);
      });
    return () => {
      mounted = false;
    };
  }, [isLoggedIn]);

  const handleDelete = (id: string) => {
    setFootprint((prev) => prev.filter((item) => item.id !== id));
    setSelected((prev) => {
      const s = new Set(prev);
      s.delete(id);
      return s;
    });
  };

  const handleDeleteSelected = () => {
    setFootprint((prev) => prev.filter((item) => !selected.has(item.id)));
    setSelected(new Set());
  };

  const handleClear = async () => {
    try {
      await userApi.clearFootprints();
    } finally {
      setFootprint([]);
      setIsManaging(false);
      setShowClearConfirm(false);
      setSelected(new Set());
    }
  };

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const s = new Set(prev);
      if (s.has(id)) s.delete(id);
      else s.add(id);
      return s;
    });
  };

  const grouped = groupByDate(footprint);

  return (
    <>
      <div className="fixed inset-0 bg-white flex flex-col">
        <SubPageNavbar
          title="我的足迹"
          rightSlot={
            isManaging ? (
              <button onClick={() => { setIsManaging(false); setSelected(new Set()); }} className="text-[14px] text-[#165DFF] font-medium active:opacity-60 transition-opacity">
                完成
              </button>
            ) : (
              <button onClick={() => setIsManaging(true)} className="text-[14px] text-[#555] font-medium active:opacity-60 transition-opacity">
                管理
              </button>
            )
          }
        />

        <div className="fixed top-[52px] left-0 right-0 z-40 bg-white flex items-center border-b border-[#F0F0F0]">
          {TABS.map((tab, idx) => (
            <button
              key={tab}
              onClick={() => setActiveTab(idx)}
              className="relative flex items-center justify-center h-10 px-5 text-[14px] transition-colors"
              style={{ color: activeTab === idx ? '#1A1A1A' : '#999', fontWeight: activeTab === idx ? 600 : 400 }}
            >
              {tab}
              {activeTab === idx && <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-5 h-[2.5px] bg-[#1A1A1A] rounded-full" />}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto" style={{ paddingTop: '92px', paddingBottom: isManaging ? '80px' : '24px', WebkitOverflowScrolling: 'touch' }}>
          {activeTab !== 0 ? (
            <div className="flex flex-col items-center justify-center pt-24 px-8">
              <div className="w-16 h-16 rounded-full bg-[#F5F5F5] flex items-center justify-center mb-4">
                <i className="ri-history-line text-3xl text-[#BDBDBD]" />
              </div>
              <p className="text-[14px] text-[#999]">暂无{TABS[activeTab]}浏览记录</p>
            </div>
          ) : footprint.length === 0 ? (
            <div className="flex flex-col items-center justify-center pt-24 px-8">
              <div className="w-16 h-16 rounded-full bg-[#F5F5F5] flex items-center justify-center mb-4">
                <i className="ri-footprint-line text-3xl text-[#BDBDBD]" />
              </div>
              <p className="text-[14px] text-[#999] mb-1">{isLoggedIn ? '暂无浏览记录' : '登录后可同步浏览记录'}</p>
              <p className="text-[12px] text-[#C8C8C8] text-center">去逛逛，你浏览过的商品会出现在这里</p>
              <button onClick={() => navigate(isLoggedIn ? '/' : '/profile')} className="mt-5 px-8 py-2 bg-[#1A1A1A] text-white text-[13px] rounded-full active:opacity-80 transition-opacity">
                {isLoggedIn ? '去逛逛' : '去登录'}
              </button>
            </div>
          ) : (
            <div className="px-3">
              <div className="flex items-center justify-between py-3 px-1">
                <span className="text-[12px] text-[#999]">共浏览 {footprint.length} 件商品</span>
                {!isManaging && (
                  <button onClick={() => setShowClearConfirm(true)} className="text-[12px] text-[#999] active:opacity-60 transition-opacity">
                    清空
                  </button>
                )}
              </div>

              {grouped.map((group) => (
                <div key={group.date} className="mb-4">
                  <div className="flex items-center gap-2 mb-2.5 px-1">
                    <span className="text-[13px] font-semibold text-[#1A1A1A]">{group.label}</span>
                    <span className="text-[11px] text-[#BDBDBD]">{group.date.slice(5).replace('-', '/')}</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {group.items.map((item) => (
                      <div key={item.id} className="relative">
                        {isManaging && (
                          <button
                            onClick={() => toggleSelect(item.id)}
                            className="absolute top-1 left-1 z-10 w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors"
                            style={{ borderColor: selected.has(item.id) ? '#1A1A1A' : '#D0D0D0', backgroundColor: selected.has(item.id) ? '#1A1A1A' : 'white' }}
                          >
                            {selected.has(item.id) && <i className="ri-check-line text-[8px] text-white" />}
                          </button>
                        )}
                        <button className="w-full bg-[#F7F7F7] rounded-xl overflow-hidden active:opacity-80 transition-opacity text-left" onClick={() => !isManaging && navigate(`/detail/${item.id}`)}>
                          <div className="w-full aspect-square overflow-hidden bg-[#F0F0F0]">
                            {item.image ? <img src={item.image} alt={item.name} className="w-full h-full object-cover object-top" /> : <div className="w-full h-full flex items-center justify-center text-[#C8C8C8]"><i className="ri-image-line text-xl" /></div>}
                          </div>
                          <div className="px-1.5 pt-1.5 pb-2">
                            <span className="text-[12px] font-bold text-[#1A1A1A]">¥{item.price}</span>
                          </div>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {isManaging && (
          <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#F0F0F0] px-4 py-3 flex items-center gap-3 z-30" style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom, 12px))' }}>
            <button onClick={() => setSelected(selected.size === footprint.length ? new Set() : new Set(footprint.map((i) => i.id)))} className="flex items-center gap-1.5 text-[13px] text-[#666] active:opacity-60 transition-opacity">
              <span className="w-4 h-4 rounded-full border-2 flex items-center justify-center" style={{ borderColor: selected.size === footprint.length && footprint.length > 0 ? '#1A1A1A' : '#D0D0D0', backgroundColor: selected.size === footprint.length && footprint.length > 0 ? '#1A1A1A' : 'white' }}>
                {selected.size === footprint.length && footprint.length > 0 && <i className="ri-check-line text-[9px] text-white" />}
              </span>
              全选
            </button>
            <div className="flex-1" />
            <button onClick={() => setShowClearConfirm(true)} className="px-5 py-2 border border-[#E0E0E0] text-[13px] text-[#666] rounded-full active:bg-[#F5F5F5] transition-colors">
              清空全部
            </button>
            <button onClick={handleDeleteSelected} disabled={selected.size === 0} className="px-5 py-2 bg-[#1A1A1A] text-white text-[13px] rounded-full active:opacity-80 transition-opacity disabled:opacity-30">
              删除({selected.size})
            </button>
          </div>
        )}
      </div>

      {showClearConfirm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-end justify-center">
          <div className="bg-white w-full rounded-t-2xl px-5 pt-5" style={{ paddingBottom: 'max(28px, env(safe-area-inset-bottom, 28px))' }}>
            <div className="w-8 h-1 bg-[#E8E8E8] rounded-full mx-auto mb-5" />
            <h3 className="text-[16px] font-semibold text-[#1A1A1A] text-center mb-1">确认清空足迹？</h3>
            <p className="text-[13px] text-[#999] text-center mb-5">清空后将无法恢复浏览记录</p>
            <div className="flex gap-3">
              <button onClick={() => setShowClearConfirm(false)} className="flex-1 py-3 bg-[#F5F5F5] text-[#666] text-[14px] rounded-xl active:bg-[#EBEBEB] transition-colors">
                取消
              </button>
              <button onClick={handleClear} className="flex-1 py-3 bg-[#1A1A1A] text-white text-[14px] rounded-xl active:opacity-80 transition-opacity">
                确认清空
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

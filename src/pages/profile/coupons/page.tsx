import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SubPageNavbar from '../../../components/feature/SubPageNavbar';
import { marketingApi } from '../../../api';
import type { UserCouponVo } from '../../../types/backend';

type TabType = 'available' | 'used' | 'expired';

interface CouponView {
  id: string;
  name: string;
  label: string;
  type: string;
  value: number;
  minAmount: number;
  description: string;
  status: TabType;
  validUntil: string;
}

const TAB_LIST: { key: TabType; label: string }[] = [
  { key: 'available', label: '可使用' },
  { key: 'used', label: '已使用' },
  { key: 'expired', label: '已过期' },
];

const LABEL_COLOR: Record<string, { bg: string; text: string }> = {
  满减: { bg: '#FFF3E8', text: '#FF6B00' },
  折扣: { bg: '#FFF3E8', text: '#FF7D00' },
  免邮: { bg: '#E8FFEA', text: '#00B42A' },
};

function normalizeStatus(status?: number | string, endAt?: string): TabType {
  if (endAt && new Date(endAt).getTime() < Date.now()) return 'expired';
  if (status === 'Used' || status === 'used' || status === 3) return 'used';
  if (status === 'Expired' || status === 'expired' || status === 4) return 'expired';
  return 'available';
}

function normalizeType(type?: string) {
  if (type === 'free_shipping' || type === 'FreeShipping') return 'free_shipping';
  if (type === 'discount' || type === 'Discount') return 'discount';
  return 'reduce';
}

function toCouponView(coupon: UserCouponVo): CouponView {
  const type = normalizeType(coupon.type);
  const status = normalizeStatus(coupon.status, coupon.endAt);
  return {
    id: String(coupon.id),
    name: coupon.name,
    label: coupon.label || (type === 'free_shipping' ? '免邮' : type === 'discount' ? '折扣' : '满减'),
    type,
    value: Number(coupon.value || 0),
    minAmount: Number(coupon.minAmount || 0),
    description: coupon.description || '下单时满足条件即可使用',
    status,
    validUntil: (coupon.endAt || '').slice(0, 10) || '长期有效',
  };
}

function getValueDisplay(coupon: CouponView) {
  if (coupon.type === 'free_shipping') return { main: '免邮', sub: '' };
  if (coupon.type === 'reduce') return { main: `¥${coupon.value}`, sub: '元' };
  return { main: `${(coupon.value * 10).toFixed(1)}`, sub: '折' };
}

function CouponCard({ coupon, inactive, onUse }: { coupon: CouponView; inactive: boolean; onUse?: () => void }) {
  const { main, sub } = getValueDisplay(coupon);
  const labelStyle = LABEL_COLOR[coupon.label] ?? { bg: '#FFF3E8', text: '#FF6B00' };

  return (
    <div
      className="flex rounded-lg overflow-hidden mb-3"
      style={{
        boxShadow: inactive ? 'none' : '0 2px 12px 0 rgba(255,107,0,0.08)',
        opacity: inactive ? 0.6 : 1,
        background: '#fff',
        filter: inactive ? 'grayscale(0.3)' : 'none',
      }}
    >
      <div
        className="flex-shrink-0 flex flex-col items-center justify-center py-5 relative"
        style={{ width: '96px', background: inactive ? 'linear-gradient(160deg, #C0C0C0 0%, #A8A8A8 100%)' : 'linear-gradient(160deg, #FF6B00 0%, #FF9A3C 100%)' }}
      >
        <div className="absolute right-0 top-0 bottom-0 flex flex-col justify-around" style={{ gap: '2px' }}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="rounded-full bg-[#F7F8FA]" style={{ width: '10px', height: '10px', marginRight: '-5px' }} />
          ))}
        </div>

        {coupon.type === 'free_shipping' ? (
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 flex items-center justify-center">
              <i className="ri-truck-line text-white" style={{ fontSize: '28px' }} />
            </div>
            <span className="text-white font-bold mt-1" style={{ fontSize: '16px' }}>免邮</span>
          </div>
        ) : (
          <div className="flex items-end gap-0.5">
            <span className="text-white font-bold leading-none" style={{ fontSize: coupon.type === 'reduce' ? '28px' : '26px' }}>{main}</span>
            {sub && <span className="text-white/80 mb-0.5" style={{ fontSize: '13px' }}>{sub}</span>}
          </div>
        )}

        <span className="text-white/70 mt-1.5" style={{ fontSize: '10px' }}>
          {coupon.minAmount > 0 ? `满${coupon.minAmount}元可用` : '无门槛'}
        </span>
      </div>

      <div className="flex-1 px-4 py-4 flex flex-col justify-between relative">
        {inactive && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center justify-center rounded-full border-2" style={{ width: '52px', height: '52px', borderColor: '#C0C0C0', opacity: 0.35, transform: 'translateY(-50%) rotate(-15deg)' }}>
            <span className="text-[#888] font-bold" style={{ fontSize: '11px', letterSpacing: '1px' }}>
              {coupon.status === 'used' ? '已使用' : '已过期'}
            </span>
          </div>
        )}

        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs px-2 py-0.5 rounded font-medium" style={{ background: inactive ? '#F0F0F0' : labelStyle.bg, color: inactive ? '#999' : labelStyle.text, fontSize: '10px' }}>
              {coupon.label}
            </span>
            <span className="font-semibold text-gray-800 truncate" style={{ fontSize: '14px', maxWidth: '140px' }}>
              {coupon.name}
            </span>
          </div>
          <p className="text-gray-400" style={{ fontSize: '12px' }}>{coupon.description}</p>
        </div>

        <div className="flex items-center justify-between mt-3">
          <span className="text-gray-300" style={{ fontSize: '10px' }}>有效期至 {coupon.validUntil}</span>
          {!inactive ? (
            <button onClick={onUse} className="flex items-center justify-center rounded text-white font-medium active:opacity-80" style={{ height: '26px', paddingLeft: '14px', paddingRight: '14px', background: 'linear-gradient(90deg, #FF6B00 0%, #FF9A3C 100%)', fontSize: '12px' }}>
              立即使用
            </button>
          ) : (
            <span className="rounded-full px-2.5 py-0.5" style={{ background: '#F5F5F5', color: '#BBBBBB', fontSize: '10px' }}>
              {coupon.status === 'used' ? '已使用' : '已过期'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CouponsPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('available');
  const [coupons, setCoupons] = useState<CouponView[]>([]);

  useEffect(() => {
    let mounted = true;
    marketingApi.myCoupons()
      .then((items) => {
        if (mounted) setCoupons(items.map(toCouponView));
      })
      .catch(() => {
        if (mounted) setCoupons([]);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const countMap: Record<TabType, number> = {
    available: coupons.filter((c) => c.status === 'available').length,
    used: coupons.filter((c) => c.status === 'used').length,
    expired: coupons.filter((c) => c.status === 'expired').length,
  };

  const list = coupons.filter((c) => c.status === activeTab);
  const inactive = activeTab !== 'available';

  return (
    <div className="fixed inset-0 bg-[#F7F8FA] flex flex-col">
      <SubPageNavbar title="我的优惠券" />

      <div className="fixed top-[52px] left-0 right-0 z-40 bg-white" style={{ boxShadow: '0 1px 0 0 #F0F0F0' }}>
        <div className="flex px-4">
          {TAB_LIST.map((tab) => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)} className="flex-1 flex flex-col items-center pb-2.5 pt-1 relative active:opacity-70">
              <span className="font-medium transition-colors" style={{ fontSize: '14px', color: activeTab === tab.key ? '#FF6B00' : '#999', fontWeight: activeTab === tab.key ? 600 : 400 }}>
                {tab.label}
                {countMap[tab.key] > 0 && (
                  <span className="ml-1 rounded-full px-1.5" style={{ fontSize: '10px', background: activeTab === tab.key ? '#FFF3E8' : '#F0F0F0', color: activeTab === tab.key ? '#FF6B00' : '#BBBBBB', verticalAlign: 'middle' }}>
                    {countMap[tab.key]}
                  </span>
                )}
              </span>
              {activeTab === tab.key && <div className="absolute bottom-0 left-1/2 -translate-x-1/2 rounded-full" style={{ width: '24px', height: '2.5px', background: '#FF6B00' }} />}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide" style={{ paddingTop: '100px', paddingBottom: '24px', WebkitOverflowScrolling: 'touch' }}>
        <div className="px-4">
          {list.length === 0 ? (
            <div className="flex flex-col items-center justify-center" style={{ paddingTop: '80px' }}>
              <div className="w-20 h-20 flex items-center justify-center rounded-full mb-4" style={{ background: '#FFF3E8' }}>
                <i className="ri-coupon-3-line" style={{ fontSize: '36px', color: '#FFB87A' }} />
              </div>
              <p className="text-gray-400 text-sm mb-1">暂无优惠券</p>
              <p className="text-gray-300" style={{ fontSize: '12px' }}>{activeTab === 'available' ? '去逛逛，领取专属优惠' : '历史记录为空'}</p>
              {activeTab === 'available' && (
                <button className="mt-6 px-8 py-2.5 rounded-full text-white text-sm font-medium active:opacity-80" style={{ background: 'linear-gradient(90deg, #FF6B00 0%, #FF9A3C 100%)' }} onClick={() => navigate('/coupon-center')}>
                  去领券
                </button>
              )}
            </div>
          ) : (
            list.map((coupon) => <CouponCard key={coupon.id} coupon={coupon} inactive={inactive} onUse={() => navigate('/')} />)
          )}
        </div>

        {activeTab === 'available' && list.length > 0 && (
          <div className="px-4 mt-2">
            <button onClick={() => navigate('/coupon-center')} className="w-full flex items-center justify-center gap-2 rounded-lg active:opacity-70" style={{ height: '44px', border: '1.5px dashed #FF6B00', color: '#FF6B00', fontSize: '14px', background: '#FFFAF5' }}>
              <div className="w-4 h-4 flex items-center justify-center">
                <i className="ri-add-circle-line" style={{ fontSize: '16px' }} />
              </div>
              去领取更多优惠券
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

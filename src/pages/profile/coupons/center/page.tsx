import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SubPageNavbar from '../../../../components/feature/SubPageNavbar';
import { marketingApi } from '../../../../api';
import type { CouponTemplateVo, UserCouponVo } from '../../../../types/backend';

type CouponTab = 'all' | 'reduce' | 'discount' | 'shipping';

interface CouponItemView {
  id: string;
  templateId: string;
  name: string;
  type: 'reduce' | 'discount' | 'free_shipping';
  labelColor: string;
  labelBg: string;
  value: number;
  minAmount: number;
  validUntil: string;
  description: string;
  channel: string;
  channelColor: string;
  channelBg: string;
  received: boolean;
  remaining: number;
}

const TABS: { key: CouponTab; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'reduce', label: '满减券' },
  { key: 'discount', label: '折扣券' },
  { key: 'shipping', label: '免邮券' },
];

function normalizeCouponType(value?: string): CouponItemView['type'] {
  const type = String(value || '').toLowerCase();
  if (type.includes('discount')) return 'discount';
  if (type.includes('shipping') || type.includes('freight') || type.includes('postage')) return 'free_shipping';
  return 'reduce';
}

function getStyle(type: CouponItemView['type']) {
  if (type === 'discount') {
    return { labelColor: '#7C3AED', labelBg: '#F3EAFF', channelColor: '#7C3AED', channelBg: '#F3EAFF' };
  }
  if (type === 'free_shipping') {
    return { labelColor: '#0891B2', labelBg: '#E0F7FA', channelColor: '#0891B2', channelBg: '#E0F7FA' };
  }
  return { labelColor: '#FF6B00', labelBg: '#FFF3E8', channelColor: '#FF6B00', channelBg: '#FFF3E8' };
}

function formatDate(value?: string) {
  if (!value) return '长期有效';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`;
}

function toCouponView(template: CouponTemplateVo, mine: UserCouponVo[]): CouponItemView {
  const type = normalizeCouponType(template.type);
  const style = getStyle(type);
  const received = mine.some((item) => String(item.couponTemplateId || item.id) === String(template.id));
  return {
    id: String(template.id),
    templateId: String(template.id),
    name: template.name,
    type,
    labelColor: style.labelColor,
    labelBg: style.labelBg,
    value: Number(template.value || 0),
    minAmount: Number(template.minAmount || 0),
    validUntil: formatDate((template as { endAt?: string }).endAt),
    description: template.description || '领取后请在有效期内使用',
    channel: template.sourceType || '平台优惠',
    channelColor: style.channelColor,
    channelBg: style.channelBg,
    received,
    remaining: Number(template.remainingCount || 0),
  };
}

function getValueDisplay(item: CouponItemView) {
  if (item.type === 'free_shipping') return { main: '免邮', sub: '' };
  if (item.type === 'reduce') return { main: `¥${item.value}`, sub: '' };
  const discount = item.value <= 1 ? item.value * 10 : item.value;
  return { main: `${discount.toFixed(1)}`, sub: '折' };
}

function CouponCard({
  item,
  onReceive,
}: {
  item: CouponItemView;
  onReceive: (id: string) => void;
}) {
  const { main, sub } = getValueDisplay(item);
  const isUrgent = item.remaining > 0 && item.remaining < 100;

  return (
    <div
      className="flex rounded-2xl overflow-hidden mb-3"
      style={{
        boxShadow: '0 2px 16px 0 rgba(0,0,0,0.06)',
        background: '#fff',
      }}
    >
      <div
        className="flex-shrink-0 flex flex-col items-center justify-center py-5 relative"
        style={{
          width: '100px',
          background: item.received
            ? 'linear-gradient(160deg, #C8C8C8 0%, #ADADAD 100%)'
            : `linear-gradient(160deg, ${item.labelColor} 0%, ${item.labelColor}CC 100%)`,
        }}
      >
        <div className="absolute right-0 top-0 bottom-0 flex flex-col justify-around">
          {Array.from({ length: 9 }).map((_, i) => (
            <div
              key={i}
              className="rounded-full bg-[#F7F8FA]"
              style={{ width: '10px', height: '10px', marginRight: '-5px' }}
            />
          ))}
        </div>

        {item.type === 'free_shipping' ? (
          <div className="flex flex-col items-center gap-1">
            <div className="w-8 h-8 flex items-center justify-center">
              <i className="ri-truck-line text-white text-2xl" />
            </div>
            <span className="text-white font-bold text-base">免邮</span>
          </div>
        ) : (
          <div className="flex items-end gap-0.5">
            <span
              className="text-white font-bold leading-none"
              style={{ fontSize: item.type === 'reduce' ? '30px' : '26px' }}
            >
              {main}
            </span>
            {sub && <span className="text-white/80 mb-1 text-sm">{sub}</span>}
          </div>
        )}
        <span className="text-white/70 mt-1.5 text-[10px]">
          {item.minAmount > 0 ? `满${item.minAmount}元可用` : '无门槛'}
        </span>
      </div>

      <div className="flex-1 px-3 py-3 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-1.5 mb-1">
            <span
              className="text-[10px] px-1.5 py-0.5 rounded font-medium"
              style={{ background: item.channelBg, color: item.channelColor }}
            >
              {item.channel}
            </span>
            <span className="text-[13px] font-semibold text-[#222] truncate" style={{ maxWidth: '130px' }}>
              {item.name}
            </span>
          </div>
          <p className="text-[11px] text-[#999] leading-4">{item.description}</p>
        </div>

        <div className="my-2">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px]" style={{ color: isUrgent ? '#FF4D4F' : '#BBBBBB' }}>
              {isUrgent ? '🔥 即将抢完' : `剩余 ${item.remaining} 张`}
            </span>
          </div>
          <div className="h-1 rounded-full bg-[#F0F0F0] overflow-hidden">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${Math.min(item.remaining, 100)}%`,
                background: isUrgent ? '#FF4D4F' : item.labelColor,
              }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[10px] text-[#BBBBBB]">有效期至 {item.validUntil}</span>
          {item.received ? (
            <span className="text-[11px] px-3 py-1 rounded-full" style={{ background: '#F5F5F5', color: '#BBBBBB' }}>
              已领取
            </span>
          ) : (
            <button
              onClick={() => onReceive(item.templateId)}
              className="text-[12px] font-semibold px-4 py-1.5 rounded-full text-white active:opacity-80 transition-opacity"
              style={{ background: `linear-gradient(90deg, ${item.labelColor} 0%, ${item.labelColor}BB 100%)` }}
            >
              立即领取
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CouponCenterPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<CouponTab>('all');
  const [templates, setTemplates] = useState<CouponTemplateVo[]>([]);
  const [receivedCoupons, setReceivedCoupons] = useState<UserCouponVo[]>([]);
  const [toast, setToast] = useState('');

  const loadData = () => {
    Promise.all([
      marketingApi.coupons(),
      marketingApi.myCoupons(),
    ]).then(([couponTemplates, mine]) => {
      setTemplates(couponTemplates);
      setReceivedCoupons(mine);
    }).catch(() => {
      setTemplates([]);
      setReceivedCoupons([]);
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  const coupons = useMemo(
    () => templates.map((item) => toCouponView(item, receivedCoupons)),
    [templates, receivedCoupons],
  );

  const filtered = coupons.filter((c) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'reduce') return c.type === 'reduce';
    if (activeTab === 'discount') return c.type === 'discount';
    if (activeTab === 'shipping') return c.type === 'free_shipping';
    return true;
  });

  const handleReceive = async (id: string) => {
    await marketingApi.receiveCoupon(id);
    setToast('领取成功！已存入我的优惠券');
    loadData();
    setTimeout(() => setToast(''), 2500);
  };

  const receivedCount = coupons.filter((c) => c.received).length;

  return (
    <div className="fixed inset-0 bg-[#F7F8FA] flex flex-col">
      <SubPageNavbar title="领券中心" />

      <div
        className="fixed top-[52px] left-0 right-0 z-40 bg-white"
        style={{ boxShadow: '0 1px 0 0 #F0F0F0' }}
      >
        <div className="flex px-4">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className="flex-1 flex flex-col items-center pb-2.5 pt-2 relative active:opacity-70"
            >
              <span
                className="font-medium transition-colors text-sm"
                style={{
                  color: activeTab === tab.key ? '#FF6B00' : '#999',
                  fontWeight: activeTab === tab.key ? 600 : 400,
                }}
              >
                {tab.label}
              </span>
              {activeTab === tab.key && (
                <div
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 rounded-full"
                  style={{ width: '24px', height: '2.5px', background: '#FF6B00' }}
                />
              )}
            </button>
          ))}
        </div>
      </div>

      <div
        className="flex-1 overflow-y-auto scrollbar-hide"
        style={{
          paddingTop: '100px',
          paddingBottom: '24px',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {receivedCount > 0 && (
          <div
            className="mx-4 mb-3 flex items-center gap-2 px-3 py-2 rounded-xl"
            style={{ background: '#FFF3E8' }}
          >
            <div className="w-4 h-4 flex items-center justify-center">
              <i className="ri-coupon-3-fill text-[#FF6B00] text-sm" />
            </div>
            <span className="text-xs text-[#FF6B00]">
              已领取 <span className="font-semibold">{receivedCount}</span> 张优惠券，
            </span>
            <button
              onClick={() => navigate('/coupons')}
              className="text-xs text-[#FF6B00] font-semibold underline active:opacity-70"
            >
              去查看
            </button>
          </div>
        )}

        <div className="px-4">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center pt-20">
              <div className="w-16 h-16 flex items-center justify-center rounded-full mb-3" style={{ background: '#FFF3E8' }}>
                <i className="ri-coupon-3-line text-3xl text-[#FFB87A]" />
              </div>
              <p className="text-sm text-[#999]">暂无该类型优惠券</p>
            </div>
          ) : (
            filtered.map((item) => (
              <CouponCard key={item.id} item={item} onReceive={handleReceive} />
            ))
          )}
        </div>

        <div className="px-4 mt-2">
          <div className="rounded-xl p-3" style={{ background: '#F7F8FA', border: '1px solid #EFEFEF' }}>
            <p className="text-[11px] text-[#BBBBBB] leading-5">
              <span className="font-semibold text-[#999]">使用说明：</span>
              优惠券领取后请在有效期内使用；部分优惠券有品类限制，请注意查看；优惠券不可转让，不可兑换现金；如有疑问请联系客服。
            </p>
          </div>
        </div>
      </div>

      {toast && (
        <div
          className="fixed left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-5 py-2.5 rounded-full"
          style={{
            bottom: '100px',
            background: 'rgba(0,0,0,0.75)',
            backdropFilter: 'blur(8px)',
          }}
        >
          <div className="w-4 h-4 flex items-center justify-center">
            <i className="ri-checkbox-circle-fill text-[#52C41A] text-base" />
          </div>
          <span className="text-white text-sm">{toast}</span>
        </div>
      )}
    </div>
  );
}

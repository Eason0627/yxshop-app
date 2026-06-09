import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { pointsApi, userApi } from '../../../api';
import type { AddressVo, PointsAccountVo, PointsGoodsVo } from '../../../types/backend';
import type { PointsMallMetaVo } from '../../../types/points';
import { pageRecords } from '../../../utils/backendMappers';

const TAG_STYLE: Record<string, { bg: string; text: string; label: string }> = {
  热门: { bg: '#FFF1F0', text: '#CF1322', label: '热门' },
  新品: { bg: '#F0F5FF', text: '#2F54EB', label: '新品' },
  限量: { bg: '#FFF7E6', text: '#D46B08', label: '限量' },
};

const EARN_WAYS = [
  {
    icon: 'ri-shopping-bag-3-line',
    label: '购物得积分',
    desc: '每消费 ¥1 得 1 积分',
    path: '/',
  },
  {
    icon: 'ri-share-forward-line',
    label: '分享得积分',
    desc: '每次分享商品 +10 积分',
    path: '/',
  },
  {
    icon: 'ri-calendar-check-line',
    label: '签到得积分',
    desc: '每日签到获取基础积分与连续奖励',
    path: '/checkin',
  },
];

interface PointsGoodsView {
  id: string;
  name: string;
  image: string;
  points: number;
  stock: number;
  category: string;
  tag?: string;
}

type PointsMallGoodsVo = PointsGoodsVo & { categoryName?: string };

function toGoodsView(goods: PointsMallGoodsVo): PointsGoodsView {
  return {
    id: String(goods.id),
    name: goods.name,
    image: goods.image || '',
    points: Number(goods.pointsPrice || 0),
    stock: Number(goods.stock || 0),
    category: inferCategory(goods),
    tag: inferTag(goods),
  };
}

function inferCategory(goods: PointsMallGoodsVo) {
  if (goods.categoryName) return goods.categoryName;
  const description = goods.description || '';
  if (description.includes('餐饮')) return '餐饮';
  if (description.includes('数码')) return '数码';
  if (description.includes('配件')) return '配件';
  if (description.includes('生活')) return '生活';
  if (description.includes('运动')) return '运动';
  if (description.includes('美妆')) return '美妆';
  return '其他';
}

function inferTag(goods: PointsMallGoodsVo) {
  if ((goods.stock || 0) > 0 && (goods.stock || 0) <= 5) return '限量';
  if ((goods.createdAt || '').slice(0, 7) >= '2026-04') return '新品';
  if ((goods.pointsPrice || 0) <= 500) return '热门';
  return undefined;
}

export default function PointsMallPage() {
  const navigate = useNavigate();
  const [exchanged, setExchanged] = useState<Set<string>>(new Set());
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [toastSuccess, setToastSuccess] = useState(true);
  const [activeCategory, setActiveCategory] = useState('全部');
  const [showExchangeModal, setShowExchangeModal] = useState(false);
  const [pendingProduct, setPendingProduct] = useState<PointsGoodsView | null>(null);
  const [defaultAddress, setDefaultAddress] = useState<AddressVo | null>(null);
  const [account, setAccount] = useState<PointsAccountVo | null>(null);
  const [products, setProducts] = useState<PointsGoodsView[]>([]);
  const [mallMeta, setMallMeta] = useState<PointsMallMetaVo>({ categories: [{ name: '全部', count: 0 }] });
  const userPoints = account?.currentPoints ?? 0;

  useEffect(() => {
    let mounted = true;
    Promise.all([pointsApi.account(), pointsApi.goods(1, 100), pointsApi.mallMeta()])
      .then(([accountData, goodsPage, meta]) => {
        if (!mounted) return;
        setAccount(accountData);
        setProducts(pageRecords(goodsPage).map((item) => toGoodsView(item as PointsMallGoodsVo)));
        setMallMeta(meta);
      })
      .catch(() => {
        if (!mounted) return;
        setAccount(null);
        setProducts([]);
        setMallMeta({ categories: [{ name: '全部', count: 0 }] });
      });
    return () => {
      mounted = false;
    };
  }, []);

  const categories = useMemo(() => mallMeta.categories.map((item) => item.name), [mallMeta]);

  const filtered = activeCategory === '全部' ? products : products.filter((product) => product.category === activeCategory);

  const showMessage = (msg: string, success = true) => {
    setToastMsg(msg);
    setToastSuccess(success);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  const handleExchangeClick = (product: PointsGoodsView) => {
    if (product.stock === 0) { showMessage('该商品已售罄', false); return; }
    if (userPoints < product.points) { showMessage('积分不足，无法兑换', false); return; }
    if (exchanged.has(product.id)) return;
    setPendingProduct(product);
    setShowExchangeModal(true);
    // Load default address for the exchange confirmation
    userApi.addresses().then(list => {
      const def = list.find((a: AddressVo) => a.defaultAddress) || list[0] || null;
      setDefaultAddress(def);
    }).catch(() => {});
  };

  const confirmExchange = async () => {
    if (!pendingProduct) return;
    const addressSnapshot = defaultAddress ? JSON.stringify(defaultAddress) : undefined;
    await pointsApi.exchange({ goodsId: pendingProduct.id, quantity: 1, addressSnapshot });
    setExchanged((prev) => new Set(prev).add(pendingProduct.id));
    setShowExchangeModal(false);
    showMessage('兑换成功！');
    setPendingProduct(null);
    const [nextAccount, nextGoods] = await Promise.all([pointsApi.account(), pointsApi.goods(1, 100)]);
    setAccount(nextAccount);
    setProducts(pageRecords(nextGoods).map((item) => toGoodsView(item as PointsMallGoodsVo)));
  };

  const getStockLabel = (stock: number) => {
    if (stock === 0) return '已售罄';
    if (stock <= 10) return `仅剩 ${stock} 件`;
    return `库存 ${stock} 件`;
  };

  const getStockColor = (stock: number) => {
    if (stock === 0) return '#BFBFBF';
    if (stock <= 10) return '#CF1322';
    return '#8C8C8C';
  };

  return (
    <div className="fixed inset-0 bg-[#F7F8FA] flex flex-col">
      <div className="flex-shrink-0 bg-white border-b border-[#F0F0F0] z-40">
        <div className="flex items-center h-[44px] px-4">
          <button onClick={() => navigate(-1)} className="w-8 h-8 flex items-center justify-center active:opacity-60 mr-2">
            <i className="ri-arrow-left-line text-xl text-[#1A1A1A]"></i>
          </button>
          <div className="flex-1 flex items-center justify-center">
            <h2 className="text-[16px] font-semibold text-[#1A1A1A]">积分商城</h2>
          </div>
          <button onClick={() => navigate('/points-mall/detail')} className="w-8 h-8 flex items-center justify-center active:opacity-60">
            <i className="ri-history-line text-xl text-[#1A1A1A]"></i>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide">
        <div className="mx-4 mt-4 rounded-lg overflow-hidden relative h-[140px]">
          <div className="absolute inset-0 bg-gradient-to-br from-[#FFAA5A] via-[#FF8A3D] to-[#FF6B00]" />
          <div className="relative z-10 px-5 py-4 h-full flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div className="w-5 h-5 flex items-center justify-center">
                  <i className="ri-copper-coin-line text-[#FFD666] text-base"></i>
                </div>
                <span className="text-white/80 text-xs font-medium">我的积分</span>
              </div>
              <span className="text-white/60 text-[11px] bg-white/10 px-2.5 py-0.5 rounded-full">普通会员</span>
            </div>
            <div className="flex items-end justify-between">
              <div className="flex items-end gap-1.5">
                <span className="text-white text-[36px] font-bold leading-none">{userPoints.toLocaleString()}</span>
                <span className="text-white/60 text-sm mb-0.5">分</span>
              </div>
              <div className="flex gap-4 text-right">
                <div>
                  <div className="text-white text-sm font-semibold">{(account?.totalEarned ?? 0).toLocaleString()}</div>
                  <div className="text-white/50 text-[10px] mt-0.5">累计获得</div>
                </div>
                <div className="w-px bg-white/20 self-stretch"></div>
                <div>
                  <div className="text-white text-sm font-semibold">{(account?.totalSpent ?? 0).toLocaleString()}</div>
                  <div className="text-white/50 text-[10px] mt-0.5">已兑换</div>
                </div>
                <div className="w-px bg-white/20 self-stretch"></div>
                <div>
                  <div className="text-white text-sm font-semibold">{account?.expireDate?.slice(5).replace('-', '.') || '--'}</div>
                  <div className="text-white/50 text-[10px] mt-0.5">到期</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-4 mt-3 bg-white rounded-lg overflow-hidden">
          <div className="flex items-center justify-between px-4 pt-3 pb-2">
            <span className="text-[13px] font-semibold text-[#1A1A1A]">积分获取途径</span>
            <button onClick={() => navigate('/points-mall/detail')} className="flex items-center gap-0.5 text-[11px] text-[#999] active:opacity-60">
              <span>积分明细</span>
              <i className="ri-arrow-right-s-line text-sm"></i>
            </button>
          </div>
          {EARN_WAYS.map((item, index) => (
            <button
              key={item.label}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-4 py-3 active:bg-[#F7F8FA] transition-colors ${index < EARN_WAYS.length - 1 ? 'border-b border-[#F5F5F5]' : ''}`}
            >
              <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#F5F5F5]">
                <i className={`${item.icon} text-base text-[#595959]`}></i>
              </div>
              <div className="flex-1 text-left">
                <div className="text-[13px] font-medium text-[#1A1A1A]">{item.label}</div>
                <div className="text-[11px] text-[#999] mt-0.5">{item.desc}</div>
              </div>
              <i className="ri-arrow-right-s-line text-base text-[#BFBFBF]"></i>
            </button>
          ))}
        </div>

        <div className="mt-3 bg-white">
          <div className="flex gap-0 overflow-x-auto scrollbar-hide px-4 py-3">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-[12px] font-medium mr-2 transition-all active:opacity-70 ${activeCategory === category ? 'bg-[#FF6B00] text-white' : 'bg-[#F5F5F5] text-[#666]'}`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="px-4 mt-3 pb-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5">
              <span className="text-[15px] font-semibold text-[#1A1A1A]">积分好物</span>
              <span className="text-[11px] text-[#999] bg-[#F5F5F5] px-2 py-0.5 rounded-full">共 {filtered.length} 件</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {filtered.map((product) => {
              const isExchanged = exchanged.has(product.id);
              const isSoldOut = product.stock === 0;
              const isLowStock = product.stock > 0 && product.stock <= 10;
              const canExchange = !isExchanged && !isSoldOut && userPoints >= product.points;

              return (
                <div key={product.id} className="bg-white rounded-lg overflow-hidden shadow-sm active:scale-[0.98] transition-transform">
                  <div className="relative aspect-square bg-[#F8F8F8] overflow-hidden">
                    <img src={product.image} alt={product.name} className={`w-full h-full object-cover object-top transition-opacity ${isSoldOut ? 'opacity-40' : ''}`} />
                    {product.tag && TAG_STYLE[product.tag] && (
                      <div className="absolute top-2 left-2 text-[10px] px-1.5 py-0.5 rounded font-medium" style={{ background: TAG_STYLE[product.tag].bg, color: TAG_STYLE[product.tag].text }}>
                        {TAG_STYLE[product.tag].label}
                      </div>
                    )}
                    {isSoldOut && (
                      <div className="absolute inset-0 flex items-center justify-center bg-white/40">
                        <span className="bg-[#8C8C8C] text-white text-[11px] font-medium px-3 py-1 rounded-full">已售罄</span>
                      </div>
                    )}
                  </div>

                  <div className="p-3">
                    <p className="text-[13px] text-[#1A1A1A] font-medium line-clamp-2 leading-snug min-h-[2.4rem]">{product.name}</p>
                    <div className="flex items-center gap-1 mt-1.5">
                      <span className="text-[10px]" style={{ color: getStockColor(product.stock) }}>{getStockLabel(product.stock)}</span>
                      {isLowStock && <span className="text-[9px] text-[#CF1322] bg-[#FFF1F0] px-1.5 py-0.5 rounded ml-auto">即将售罄</span>}
                    </div>
                    <div className="flex items-center gap-1 mt-2">
                      <div className="w-4 h-4 flex items-center justify-center">
                        <i className="ri-copper-coin-line text-[#FAAD14] text-sm"></i>
                      </div>
                      <span className="text-[#1A1A1A] font-bold text-[15px]">{product.points.toLocaleString()}</span>
                      <span className="text-[#999] text-[11px]">积分</span>
                    </div>
                    <button
                      onClick={() => handleExchangeClick(product)}
                      disabled={isExchanged || isSoldOut}
                      className={`mt-2.5 w-full h-[34px] rounded text-[12px] font-semibold transition-all active:scale-95 ${isExchanged || isSoldOut ? 'bg-[#F0F0F0] text-[#BFBFBF]' : canExchange ? 'bg-[#FF6B00] text-white' : 'bg-[#F0F0F0] text-[#BFBFBF]'}`}
                    >
                      {isExchanged ? '已兑换' : isSoldOut ? '已售罄' : !canExchange ? '积分不足' : '立即兑换'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <div className="w-12 h-12 flex items-center justify-center">
                <i className="ri-inbox-2-line text-4xl text-[#D9D9D9]"></i>
              </div>
              <span className="text-[13px] text-[#999]">该分类暂无商品</span>
            </div>
          )}
        </div>
      </div>

      {showExchangeModal && pendingProduct && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-end">
          <div className="bg-white w-full rounded-t-2xl px-5 pt-5"
            style={{ paddingBottom: 'max(24px, env(safe-area-inset-bottom))' }}>
            <div className="w-10 h-1 bg-[#E8E8E8] rounded-full mx-auto mb-5" />
            <h3 className="text-[16px] font-semibold text-[#1A1A1A] text-center mb-1">确认兑换</h3>
            <p className="text-[13px] text-[#999] text-center mb-5">
              将消耗 <span className="text-[#FAAD14] font-bold">{pendingProduct.points.toLocaleString()}</span> 积分兑换该商品
            </p>

            {/* 商品信息 */}
            <div className="flex items-center gap-3 bg-[#F7F8FA] rounded-xl p-3 mb-4">
              <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#F0F0F0] flex-shrink-0">
                <img src={pendingProduct.image} alt={pendingProduct.name} className="w-full h-full object-cover object-top" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-medium text-[#1A1A1A] line-clamp-2">{pendingProduct.name}</p>
                <div className="flex items-center gap-1 mt-1.5">
                  <i className="ri-copper-coin-line text-[#FAAD14] text-xs" />
                  <span className="text-[#FAAD14] text-sm font-bold">{pendingProduct.points.toLocaleString()} 积分</span>
                </div>
              </div>
            </div>

            {/* 收货地址 */}
            {defaultAddress ? (
              <button onClick={() => navigate('/address')}
                className="w-full flex items-center gap-2.5 bg-[#F7F8FA] rounded-xl px-3 py-2.5 mb-4 active:bg-[#F0F0F0] transition-colors">
                <i className="ri-map-pin-line text-base text-[#FF6B00]" />
                <div className="flex-1 min-w-0 text-left">
                  <div className="text-[12px] font-medium text-[#1A1A1A]">
                    {defaultAddress.receiverName}
                    <span className="text-[#999] font-normal ml-2">{defaultAddress.phone}</span>
                  </div>
                  <div className="text-[11px] text-[#999] truncate mt-0.5">
                    {defaultAddress.fullAddress}
                  </div>
                </div>
                <i className="ri-arrow-right-s-line text-sm text-[#C8C8C8] flex-shrink-0" />
              </button>
            ) : (
              <button onClick={() => navigate('/address/add')}
                className="w-full flex items-center justify-center gap-2 bg-[#FFF4E6] rounded-xl px-3 py-2.5 mb-4 active:bg-[#FFE8CC] transition-colors text-[#FF6B00] text-[13px] font-medium">
                <i className="ri-add-line" />
                <span>添加收货地址</span>
              </button>
            )}

            {/* 积分明细 */}
            <div className="space-y-2 mb-5 px-1">
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-[#999]">当前积分</span>
                <span className="text-[#1A1A1A] font-semibold">{userPoints.toLocaleString()} 分</span>
              </div>
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-[#999]">兑换后剩余</span>
                <span className="text-[#FF6B00] font-semibold">{(userPoints - pendingProduct.points).toLocaleString()} 分</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => { setShowExchangeModal(false); setPendingProduct(null); }}
                className="flex-1 py-3.5 bg-[#F5F5F5] text-[#666] text-[14px] rounded-xl active:bg-[#EBEBEB]">
                取消
              </button>
              <button
                onClick={confirmExchange}
                className="flex-1 py-3.5 bg-[#FF6B00] text-white text-[14px] font-semibold rounded-xl active:opacity-90">
                确认兑换
              </button>
            </div>
          </div>
        </div>
      )}

      {showToast && (
        <div className={`fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[100] text-white text-[13px] px-5 py-2.5 rounded-lg flex items-center gap-2 ${toastSuccess ? 'bg-[#1A1A1A]/80' : 'bg-[#FF4D4F]/90'}`}>
          <div className="w-4 h-4 flex items-center justify-center">
            <i className={toastSuccess ? 'ri-checkbox-circle-line' : 'ri-close-circle-line'}></i>
          </div>
          {toastMsg}
        </div>
      )}
    </div>
  );
}

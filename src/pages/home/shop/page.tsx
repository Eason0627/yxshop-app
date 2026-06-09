import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../../../components/feature/Navbar';
import { marketingApi, shopApi } from '../../../api';
import type { ActivityVo, AppProductVo, CouponTemplateVo, ShopVo } from '../../../types/backend';
import { parseTextList, productMainImage } from '../../../utils/backendMappers';

type SortType = 'default' | 'sales' | 'price-asc' | 'price-desc';

interface FilterState {
  minPrice: string;
  maxPrice: string;
}

function formatStat(n: number | undefined | null): string {
  if (!n) return '0';
  if (n >= 10000) return `${(n / 10000).toFixed(1)}万`;
  return String(n);
}

function getCouponTypeLabel(type?: string): string {
  switch (type) {
    case 'free_shipping': return '无门槛券';
    case 'reduce': return '店铺满减';
    case 'discount': return '折扣券';
    case 'gift': return '赠品券';
    default: return '优惠券';
  }
}

function daysRemaining(endAt?: string): string | null {
  if (!endAt) return null;
  const diff = Math.ceil((new Date(endAt).getTime() - Date.now()) / 86400000);
  return diff > 0 ? `距结束 ${diff} 天` : null;
}

export default function ShopPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [shop, setShop] = useState<ShopVo | null>(null);
  const [activeTab, setActiveTab] = useState<'home' | 'products' | 'new'>('home');
  const [sortType, setSortType] = useState<SortType>('default');
  const [showFilterDrawer, setShowFilterDrawer] = useState(false);
  const [filter, setFilter] = useState<FilterState>({ minPrice: '', maxPrice: '' });
  const [appliedFilter, setAppliedFilter] = useState<FilterState>({ minPrice: '', maxPrice: '' });
  const [claimToast, setClaimToast] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    let mounted = true;
    setLoading(true);
    shopApi.home(id)
      .then((data) => { if (mounted) setShop(data); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [id]);

  const shopProducts = useMemo(() => shop?.products || [], [shop]);
  const newProducts = useMemo(() => shopProducts.slice(Math.floor(shopProducts.length / 2)), [shopProducts]);
  const coupons = shop?.coupons || [];
  const shopActivities = shop?.activities || [];
  const tags = parseTextList(shop?.tags);
  const displayName = shop?.displayName || shop?.shopName || '店铺';
  const shopAvatar = shop?.avatar || shop?.logo || shop?.shopImage || '';

  const displayProducts = useMemo(() => {
    let base: AppProductVo[] = activeTab === 'new' ? newProducts : shopProducts;
    if (appliedFilter.minPrice) base = base.filter(p => p.price >= Number(appliedFilter.minPrice));
    if (appliedFilter.maxPrice) base = base.filter(p => p.price <= Number(appliedFilter.maxPrice));
    const sorted = [...base];
    sorted.sort((a, b) => {
      switch (sortType) {
        case 'sales': return (b.sales || 0) - (a.sales || 0);
        case 'price-asc': return a.price - b.price;
        case 'price-desc': return b.price - a.price;
        default: return 0;
      }
    });
    return sorted;
  }, [activeTab, appliedFilter, newProducts, shopProducts, sortType]);

  const handleApplyFilter = () => { setAppliedFilter({ ...filter }); setShowFilterDrawer(false); };
  const handleResetFilter = () => { const e = { minPrice: '', maxPrice: '' }; setFilter(e); setAppliedFilter(e); };
  const hasActiveFilter = appliedFilter.minPrice !== '' || appliedFilter.maxPrice !== '';

  const handleClaimCoupon = async (couponId: string | number) => {
    try {
      await marketingApi.receiveCoupon(couponId);
      setClaimToast('领取成功！优惠券已存入账户');
    } catch (error) {
      setClaimToast(error instanceof Error ? error.message : '领取失败');
    }
    setTimeout(() => setClaimToast(''), 2000);
  };

  if (loading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#F5F5F5]">
        <div className="flex items-center gap-2 text-sm text-[#999]">
          <i className="ri-loader-4-line animate-spin text-[#165DFF]" />
          <span>加载店铺中...</span>
        </div>
      </div>
    );
  }

  if (!shop) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#F5F5F5]">
        <p className="text-sm text-[#999]">店铺不存在</p>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 flex flex-col bg-[#F5F5F5]">
      <Navbar title={displayName} showBack />

      {claimToast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-[100] bg-[#333]/90 text-white text-xs px-4 py-2 rounded-full shadow-lg">
          {claimToast}
        </div>
      )}

      <div
        className="flex-1 overflow-y-auto scrollbar-hide"
        style={{ paddingTop: '44px', WebkitOverflowScrolling: 'touch' }}
      >
        {/* 店铺头部 */}
        <div className="bg-white">
          <div className="relative w-full h-[160px] overflow-hidden bg-[#E8F0FF]">
            {shop.banner
              ? <img src={shop.banner} alt={displayName} className="w-full h-full object-cover" />
              : <div className="w-full h-full" style={{ background: 'linear-gradient(135deg,#E8F0FF 0%,#C8D8FF 100%)' }} />
            }
            {/* 渐变遮罩让下方内容过渡自然 */}
            <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-white/60 to-transparent" />
          </div>

          <div className="px-4 py-3">
            <div className="flex items-start gap-3">
              <div className="w-14 h-14 rounded-full border-2 border-white shadow-sm flex-shrink-0 overflow-hidden bg-[#F5F5F5] -mt-7 relative z-10">
                {shopAvatar && <img src={shopAvatar} alt={displayName} className="w-full h-full object-cover" />}
              </div>
              <div className="flex-1 min-w-0 pt-1">
                <h1 className="text-base font-semibold text-[#333333] mb-1">{displayName}</h1>
                <p className="text-xs text-[#999999] line-clamp-2 mb-2">{shop.shopDescription || shop.location}</p>
                <div className="flex flex-wrap gap-1.5">
                  {tags.map((tag, index) => (
                    <span key={index} className="px-2 py-0.5 bg-[#E8F0FF] text-[#165DFF] text-[10px] rounded">
                      {tag}
                    </span>
                  ))}
                  {shop.brandShop && (
                    <span className="px-2 py-0.5 bg-[#FFF1F0] text-[#FF4D4F] text-[10px] rounded">品牌店</span>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mt-4 pt-3 border-t border-[#F0F0F0]">
              {[
                { value: formatStat(shop.followers), label: '粉丝' },
                { value: formatStat(shop.sales), label: '销量' },
                { value: shop.rating ?? '5.0', label: '评分' },
              ].map((item, i) => (
                <div key={i} className="text-center">
                  <div className="text-base font-semibold text-[#333333]">{item.value}</div>
                  <div className="text-[10px] text-[#999999] mt-0.5">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tab 切换 */}
        <div className="sticky top-0 z-10 bg-white border-b border-[#F0F0F0] mt-2">
          <div className="grid grid-cols-3">
            {(['home', 'products', 'new'] as const).map((tab) => {
              const labels = { home: '店铺首页', products: '全部商品', new: '新品上架' };
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`py-3 text-sm font-medium transition-colors ${
                    activeTab === tab ? 'text-[#165DFF] border-b-2 border-[#165DFF]' : 'text-[#666666]'
                  }`}
                >
                  {labels[tab]}
                </button>
              );
            })}
          </div>

          {activeTab !== 'home' && (
            <div className="grid grid-cols-4 border-t border-[#F0F0F0] h-11">
              <button
                onClick={() => setSortType('default')}
                className={`flex items-center justify-center h-full text-sm font-medium ${sortType === 'default' ? 'text-[#165DFF]' : 'text-[#666]'}`}
              >
                综合
              </button>
              <button
                onClick={() => setSortType('sales')}
                className={`flex items-center justify-center h-full text-sm font-medium ${sortType === 'sales' ? 'text-[#165DFF]' : 'text-[#666]'}`}
              >
                销量
              </button>
              <button
                onClick={() => setSortType(sortType === 'price-asc' ? 'price-desc' : 'price-asc')}
                className={`flex items-center justify-center gap-1 h-full text-sm font-medium ${sortType.startsWith('price') ? 'text-[#165DFF]' : 'text-[#666]'}`}
              >
                价格
                <div className="flex flex-col gap-0.5">
                  <i className={`ri-arrow-up-s-fill text-xs leading-none ${sortType === 'price-asc' ? 'text-[#165DFF]' : 'text-[#CCC]'}`}></i>
                  <i className={`ri-arrow-down-s-fill text-xs leading-none ${sortType === 'price-desc' ? 'text-[#165DFF]' : 'text-[#CCC]'}`}></i>
                </div>
              </button>
              <button
                onClick={() => setShowFilterDrawer(true)}
                className={`flex items-center justify-center gap-1 h-full text-sm font-medium ${hasActiveFilter ? 'text-[#165DFF]' : 'text-[#666]'}`}
              >
                筛选
                <i className={`ri-filter-3-line text-sm ${hasActiveFilter ? 'text-[#165DFF]' : ''}`}></i>
              </button>
            </div>
          )}
        </div>

        {/* 内容区 */}
        <div className="pb-6">
          {activeTab === 'home' ? (
            <div>
              <ProductRail products={shopProducts} onMore={() => setActiveTab('products')} />
              <CouponRail coupons={coupons} onClaim={handleClaimCoupon} />
              <ActivitySection activities={shopActivities} />
            </div>
          ) : (
            <ProductGrid products={displayProducts} />
          )}
        </div>
      </div>

      {/* 筛选抽屉 */}
      {showFilterDrawer && (
        <div className="fixed inset-0 z-50" onClick={() => setShowFilterDrawer(false)}>
          <div className="absolute inset-0 bg-black/40" />
          <div
            className="absolute top-0 right-0 h-full w-[280px] bg-white flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-4 border-b border-[#F0F0F0]">
              <span className="text-base font-semibold text-[#333]">筛选</span>
              <button onClick={() => setShowFilterDrawer(false)} className="w-8 h-8 flex items-center justify-center text-[#999]">
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-4">
              <h4 className="text-sm font-semibold text-[#333] mb-3">价格区间</h4>
              <div className="flex items-center gap-3">
                <div className="flex-1 h-10 bg-[#F5F5F5] rounded-lg flex items-center px-3">
                  <input
                    type="number"
                    placeholder="最低价"
                    value={filter.minPrice}
                    onChange={(e) => setFilter(f => ({ ...f, minPrice: e.target.value }))}
                    className="w-full bg-transparent text-sm text-[#333] outline-none border-none"
                  />
                </div>
                <span className="text-[#CCC] text-sm">—</span>
                <div className="flex-1 h-10 bg-[#F5F5F5] rounded-lg flex items-center px-3">
                  <input
                    type="number"
                    placeholder="最高价"
                    value={filter.maxPrice}
                    onChange={(e) => setFilter(f => ({ ...f, maxPrice: e.target.value }))}
                    className="w-full bg-transparent text-sm text-[#333] outline-none border-none"
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                {[
                  { label: '100以下', min: '', max: '100' },
                  { label: '100-500', min: '100', max: '500' },
                  { label: '500-1000', min: '500', max: '1000' },
                  { label: '1000以上', min: '1000', max: '' },
                ].map((opt) => {
                  const active = filter.minPrice === opt.min && filter.maxPrice === opt.max;
                  return (
                    <button
                      key={opt.label}
                      onClick={() => setFilter(f => ({ ...f, minPrice: opt.min, maxPrice: opt.max }))}
                      className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${active ? 'bg-[#165DFF] text-white border-[#165DFF]' : 'bg-white text-[#666] border-[#E0E0E0]'}`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="px-4 py-4 border-t border-[#F0F0F0] flex gap-3">
              <button onClick={handleResetFilter} className="flex-1 h-11 rounded-full border border-[#E0E0E0] text-sm text-[#666] active:opacity-80">重置</button>
              <button onClick={handleApplyFilter} className="flex-1 h-11 rounded-full bg-[#165DFF] text-white text-sm font-medium active:opacity-80">确定</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─────────── 热销商品横向轨道 ─────────── */
function ProductRail({ products, onMore }: { products: AppProductVo[]; onMore: () => void }) {
  const navigate = useNavigate();
  if (products.length === 0) return null;
  return (
    <div className="bg-white mt-2 pt-4 pb-3">
      <div className="flex items-center justify-between px-4 mb-3">
        <div className="flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-[#165DFF]"></span>
          <h3 className="text-sm font-semibold text-[#333]">热销商品</h3>
          <span className="text-[10px] text-[#FF4D4F] bg-[#FFF1F0] px-1.5 py-0.5 rounded-full font-medium">HOT</span>
        </div>
        <button onClick={onMore} className="flex items-center gap-0.5 text-xs text-[#999]">
          查看全部 <i className="ri-arrow-right-s-line"></i>
        </button>
      </div>
      <div className="flex gap-3 px-4 overflow-x-auto scrollbar-hide" style={{ WebkitOverflowScrolling: 'touch' }}>
        {products.slice(0, 10).map((product) => (
          <button
            key={String(product.id)}
            onClick={() => navigate(`/detail/${product.id}`)}
            className="flex-shrink-0 w-[120px] bg-[#F8F8F8] rounded-xl overflow-hidden active:opacity-75 text-left"
          >
            <div className="relative w-full h-[120px] overflow-hidden">
              <img src={productMainImage(product)} alt={product.name} className="w-full h-full object-cover" />
              {product.tag && (
                <div
                  className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[9px] font-medium"
                  style={{ backgroundColor: product.tagBg || 'rgba(255,77,79,0.15)', color: product.tagColor || '#FF4D4F' }}
                >
                  {product.tag}
                </div>
              )}
            </div>
            <div className="p-2">
              <p className="text-[11px] text-[#333] line-clamp-2 mb-1.5 leading-tight min-h-[28px]">{product.name}</p>
              <div className="flex items-baseline gap-0.5">
                <span className="text-[#FF4D4F] text-[10px]">¥</span>
                <span className="text-[#FF4D4F] text-sm font-semibold">{product.price}</span>
              </div>
              <p className="text-[9px] text-[#BBBBBB] mt-0.5">已售{product.sales || 0}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ─────────── 领券中心 ─────────── */
function CouponRail({ coupons, onClaim }: { coupons: CouponTemplateVo[]; onClaim: (id: string | number) => void }) {
  if (coupons.length === 0) return null;
  return (
    <div className="bg-white mt-2 pt-4 pb-4">
      <div className="flex items-center justify-between px-4 mb-3">
        <div className="flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-[#FF4D4F]"></span>
          <h3 className="text-sm font-semibold text-[#333]">领券中心</h3>
        </div>
        <span className="text-[10px] text-[#FF4D4F]">限量领取</span>
      </div>
      <div className="flex gap-3 px-4 overflow-x-auto scrollbar-hide" style={{ WebkitOverflowScrolling: 'touch' }}>
        {coupons.map((coupon) => (
          <div
            key={String(coupon.id)}
            className="flex-shrink-0 w-[148px] rounded-xl overflow-hidden"
            style={{ background: 'linear-gradient(135deg,#FF6B6B 0%,#FF4D4F 100%)' }}
          >
            <div className="px-3 pt-3 pb-1">
              {/* 券类型标签 */}
              <div className="mb-1">
                <span className="text-[9px] px-1.5 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(255,255,255,0.25)', color: 'rgba(255,255,255,0.9)' }}>
                  {getCouponTypeLabel(coupon.type)}
                </span>
              </div>
              {/* 券面值 */}
              <div className="flex items-baseline gap-0.5 mb-0.5">
                {coupon.type === 'reduce' ? (
                  <>
                    <span className="text-white/80 text-xs">¥</span>
                    <span className="text-white text-2xl font-bold leading-none">{coupon.value ?? 0}</span>
                  </>
                ) : coupon.type === 'discount' ? (
                  <span className="text-white text-2xl font-bold leading-none">
                    {coupon.value ? `${Math.round(coupon.value * 10)}折` : '折扣'}
                  </span>
                ) : coupon.type === 'free_shipping' ? (
                  <span className="text-white text-lg font-bold leading-none">免运费</span>
                ) : (
                  <>
                    <span className="text-white/80 text-xs">¥</span>
                    <span className="text-white text-2xl font-bold leading-none">{coupon.value ?? 0}</span>
                  </>
                )}
              </div>
              <p className="text-white/80 text-[10px]">{coupon.description || (coupon.minAmount ? `满${coupon.minAmount}可用` : '全场通用')}</p>
            </div>
            {/* 虚线分割 */}
            <div className="relative h-[1px] mx-0 my-1.5">
              <div
                className="absolute inset-0"
                style={{ background: 'repeating-linear-gradient(90deg,transparent,transparent 6px,rgba(245,245,245,0.5) 6px,rgba(245,245,245,0.5) 12px)' }}
              />
            </div>
            <div className="px-3 py-2 flex items-center justify-between">
              <span className="text-white/70 text-[10px] truncate mr-1">{coupon.name}</span>
              <button
                onClick={() => onClaim(coupon.id)}
                className="flex-shrink-0 text-[10px] font-medium px-2 py-1 rounded-full bg-white text-[#FF4D4F] active:scale-95 transition-transform"
              >
                立即领
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────── 店铺活动 ─────────── */
function ActivitySection({ activities }: { activities: ActivityVo[] }) {
  if (activities.length === 0) return null;
  return (
    <div className="bg-white mt-2 pt-4 pb-4">
      <div className="flex items-center gap-2 px-4 mb-3">
        <span className="w-1 h-4 rounded-full bg-[#FF7A00]"></span>
        <h3 className="text-sm font-semibold text-[#333]">店铺活动</h3>
        <span className="text-[10px] text-[#999]">{activities.length}个进行中</span>
      </div>
      <div className="flex flex-col gap-3 px-4">
        {activities.map((activity) => {
          const remaining = daysRemaining(activity.endAt);
          const tagBg = activity.tagBg || 'rgba(255,255,255,0.9)';
          const tagColor = activity.tagColor || '#FF4D4F';
          return (
            <div key={String(activity.id)} className="rounded-xl overflow-hidden active:opacity-80 transition-opacity">
              <div className="relative w-full h-[110px] bg-[#F0F0F0]">
                {activity.image && (
                  <img src={activity.image} alt={activity.title} className="w-full h-full object-cover object-top" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                {activity.tag && (
                  <div
                    className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded text-[10px] font-medium"
                    style={{ backgroundColor: tagBg, color: tagColor }}
                  >
                    {activity.tag}
                  </div>
                )}
                <div className="absolute bottom-0 left-0 right-0 px-3 pb-2.5">
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-white text-sm font-semibold leading-tight">{activity.title}</p>
                      {activity.subtitle && (
                        <p className="text-white/75 text-[10px] mt-0.5 line-clamp-1">{activity.subtitle}</p>
                      )}
                    </div>
                    {remaining && (
                      <div className="flex-shrink-0 ml-2">
                        <span className="text-[9px] text-white/80 bg-black/30 px-1.5 py-0.5 rounded-full whitespace-nowrap">
                          {remaining}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ─────────── 全部商品网格 ─────────── */
function ProductGrid({ products }: { products: AppProductVo[] }) {
  const navigate = useNavigate();
  if (products.length === 0) {
    return (
      <div className="text-center py-16">
        <i className="ri-inbox-line text-5xl text-[#CCCCCC] mb-3"></i>
        <p className="text-sm text-[#999999]">暂无商品</p>
      </div>
    );
  }
  return (
    <div className="p-3">
      <div className="grid grid-cols-2 gap-2.5">
        {products.map((product) => (
          <button
            key={String(product.id)}
            onClick={() => navigate(`/detail/${product.id}`)}
            className="bg-white rounded-lg overflow-hidden active:opacity-80 transition-opacity text-left"
          >
            <div className="relative w-full pt-[100%] overflow-hidden">
              <img src={productMainImage(product)} alt={product.name} className="absolute inset-0 w-full h-full object-cover" />
              {product.tag && (
                <div
                  className="absolute top-2 left-2 px-1.5 py-0.5 rounded text-[10px] font-medium"
                  style={{ backgroundColor: product.tagBg || 'rgba(255,77,79,0.15)', color: product.tagColor || '#FF4D4F' }}
                >
                  {product.tag}
                </div>
              )}
            </div>
            <div className="p-2.5">
              <h3 className="text-xs text-[#333333] line-clamp-2 mb-1.5 min-h-[32px]">{product.name}</h3>
              <div className="flex items-baseline gap-1 mb-1">
                <span className="text-[#FF4D4F] text-[10px]">¥</span>
                <span className="text-[#FF4D4F] text-base font-semibold">{product.price}</span>
                {product.originalPrice && (
                  <span className="text-[#999999] text-[10px] line-through ml-1">¥{product.originalPrice}</span>
                )}
              </div>
              <div className="flex items-center justify-between text-[10px] text-[#999999]">
                <span>已售{product.sales || 0}</span>
                <div className="flex items-center gap-0.5">
                  <i className="ri-star-fill text-[#FFA940]"></i>
                  <span>{product.rating ?? 5}</span>
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

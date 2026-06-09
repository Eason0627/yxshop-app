import { useState, useEffect, useCallback, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Banner from './components/Banner';
import ChannelGrid from './components/ChannelGrid';
import MasonryGrid from './components/MasonryGrid';
import ReelFeed from './components/ReelFeed';
import { usePullToRefresh } from '../../hooks/usePullToRefresh';
import { marketingApi } from '../../api';
import type { WaterfallItem } from '../../types/waterfall';
import { toBannerItem } from '../../utils/backendMappers';

type HomeTab = 'home' | 'recommend';

const ITEMS_PER_PAGE = 20;

const HOT_KEYWORDS = [
  '夏日防晒必备清单',
  '戴森吹风机测评',
  '百元平价好物推荐',
  '运动健身装备合集',
  '护肤精华排行榜',
  '数码好物开箱',
  '通勤穿搭分享',
  '家居好物种草',
];

function SearchHotKeyword({ onClick }: { onClick: () => void }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setAnimating(true);
      setTimeout(() => {
        setCurrentIndex(prev => (prev + 1) % HOT_KEYWORDS.length);
        setAnimating(false);
      }, 300);
    }, 2800);
    return () => clearInterval(timer);
  }, []);

  return (
    <button
      onClick={onClick}
      className="flex-1 flex items-center gap-2 h-[36px] rounded-full px-4 active:opacity-80 overflow-hidden"
      style={{ background: '#F3F4F6', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}
    >
      <div className="w-4 h-4 flex items-center justify-center flex-shrink-0">
        <i className="ri-search-line text-base text-[#BBBBBB]" />
      </div>
      <div className="flex-1 overflow-hidden h-full flex items-center">
        <span
          className="text-sm text-[#BBBBBB] whitespace-nowrap transition-all duration-300"
          style={{
            opacity: animating ? 0 : 1,
            transform: animating ? 'translateY(-6px)' : 'translateY(0)',
          }}
        >
          {HOT_KEYWORDS[currentIndex]}
        </span>
      </div>
      <span
        className="text-[10px] font-medium flex-shrink-0 px-1.5 py-0.5 rounded-full"
        style={{ background: 'rgba(255,107,0,0.1)', color: '#FF6B00' }}
      >
        热搜
      </span>
    </button>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<HomeTab>('home');
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [banners, setBanners] = useState<ReturnType<typeof toBannerItem>[]>([]);
  const [items, setItems] = useState<WaterfallItem[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const allItemsRef = useRef<WaterfallItem[]>([]);
  const displayCountRef = useRef(ITEMS_PER_PAGE);
  const scrollRef = useRef<HTMLDivElement>(null);

  const loadHomeData = useCallback(async () => {
    const payload = await marketingApi.home();
    const bannerList = ((payload.banners as Array<{ id: string | number; image: string; title: string }>) || []);
    const productList = ((payload.recommendProducts as Array<Record<string, unknown>>) || []);

    setBanners(bannerList.map(toBannerItem));
    
    // 构建混合瀑布流
    const mixedItems: WaterfallItem[] = [];
    let itemIndex = 0;
    
    // 1. 颁奖台 (podium)
    const podiumItems = (payload.podium as Array<Record<string, unknown>>) || [];
    if (podiumItems.length >= 3) {
      mixedItems.push({
        id: 'podium_card', type: 'podium', name: '热销TOP3', price: 0, image: '', imageRatio: 1,
        podiumItems: podiumItems.slice(0, 3).map((p, i) => ({
          rank: (i + 1) as 1|2|3,
          id: String(p.id || ''), name: String(p.name || ''), price: Number(p.price || 0),
          image: String(p.image || ''), sales: Number(p.sales || 0)
        }))
      });
    }
    
    // 2. 活动卡片 (activityCards)
    const activityCards = (payload.activityCards as Array<Record<string, unknown>>) || [];
    activityCards.slice(0, 3).forEach((act, i) => {
      mixedItems.push({
        id: `act_card_${i}`, type: 'activityCard', name: String(act.title || ''), price: 0,
        image: String(act.image || ''), imageRatio: 1.0,
        activityId: String(act.id || ''), activityTag: String(act.tag || ''),
        activityTitle: String(act.title || ''), activitySubtitle: String(act.subtitle || ''),
        activityEndTime: act.endAt ? new Date(String(act.endAt)).getTime() : undefined,
        activityDiscount: String(act.discountText || '')
      });
    });
    
    // 3. 品牌精选 (brandPicks)
    const brandPicks = (payload.brandPicks as Array<Record<string, unknown>>) || [];
    brandPicks.slice(0, 3).forEach((bp, i) => {
      mixedItems.push({
        id: `bp_${bp.id || i}`, type: 'brandPick', name: String(bp.name || ''),
        price: Number(bp.price || 0), originalPrice: bp.originalPrice ? Number(bp.originalPrice) : undefined,
        image: String(bp.image || ''), imageRatio: 1.1 + (i * 0.1),
        tag: bp.tag ? String(bp.tag) : undefined, tagColor: bp.tagColor ? String(bp.tagColor) : '#165DFF',
        tagBg: bp.tagBg ? String(bp.tagBg) : '#E8F0FF',
        shopId: bp.shopId ? String(bp.shopId) : undefined,
        shopName: bp.shopName ? String(bp.shopName) : undefined,
        shopAvatar: bp.shopLogo ? String(bp.shopLogo) : bp.shopAvatar ? String(bp.shopAvatar) : undefined,
        sales: Number(bp.sales || 0), likes: Number(bp.likes || 0)
      });
    });
    
    // 4. 编辑精选 (editorPicks)
    const editorPicks = (payload.editorPicks as Array<Record<string, unknown>>) || [];
    editorPicks.forEach((ep, i) => {
      mixedItems.push({
        id: `ep_${ep.id || i}`, type: 'editorPick', name: String(ep.name || ''),
        price: Number(ep.price || 0), originalPrice: ep.originalPrice ? Number(ep.originalPrice) : undefined,
        image: String(ep.image || ''), imageRatio: 1.0 + (i % 3) * 0.15,
        tag: '编辑精选', tagColor: '#722ED1', tagBg: '#F9F0FF',
        shopId: ep.shopId ? String(ep.shopId) : undefined,
        shopName: ep.shopName ? String(ep.shopName) : undefined,
        sales: Number(ep.sales || 0), likes: Number(ep.likes || 0)
      });
    });
    
    // 已在瀑布流前段展示的商品 ID（podium / brandPicks / editorPicks），推荐列表里不再重复
    const shownProductIds = new Set<string>([
      ...podiumItems.map(p => String(p.id || '')),
      ...brandPicks.map(p => String(p.id || '')),
      ...editorPicks.map(p => String(p.id || '')),
    ]);

    // 5. 推荐商品 (recommendProducts) + 热销标记
    const hotSaleIds = new Set(((payload.hotSaleProducts as Array<Record<string, unknown>>) || []).map(p => String(p.id)));
    productList.forEach((item, index) => {
      const id = String(item.id || index);
      if (shownProductIds.has(id)) return; // 已在前段展示，跳过
      const isHot = hotSaleIds.has(id);
      mixedItems.push({
        id: `rec_${id}`,
        type: isHot ? 'hotSale' : index % 4 === 0 ? 'guessLike' : 'product',
        name: String(item.name || ''),
        price: Number(item.price || 0),
        originalPrice: item.originalPrice === undefined ? undefined : Number(item.originalPrice),
        image: String(item.mainImage || item.image || ''),
        imageRatio: 0.95 + (index % 5) * 0.12,
        tag: isHot ? '热卖' : item.tag ? String(item.tag) : undefined,
        tagColor: isHot ? '#FF4D4F' : item.tagColor ? String(item.tagColor) : undefined,
        tagBg: isHot ? '#FFF1F0' : item.tagBg ? String(item.tagBg) : undefined,
        sales: Number(item.sales || 0), rating: Number(item.rating || 0), likes: Number(item.likes || 0),
        shopId: item.shopId === undefined ? undefined : String(item.shopId),
        shopName: item.shopName ? String(item.shopName) : undefined,
        shopAvatar: item.shopLogo ? String(item.shopLogo) : item.shopAvatar ? String(item.shopAvatar) : undefined,
      });
    });
    
    // 客户端分页：初始加载前 20 条，触底再加载
    allItemsRef.current = mixedItems;
    displayCountRef.current = ITEMS_PER_PAGE;
    setItems(mixedItems.slice(0, ITEMS_PER_PAGE));
    setHasMore(mixedItems.length > ITEMS_PER_PAGE);
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await loadHomeData();
    } finally {
      setRefreshing(false);
    }
  };

  usePullToRefresh(handleRefresh);

  // 触底加载更多：从 allItemsRef 客户端分页，无需再次请求接口
  const handleLoadMore = useCallback(() => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const newCount = displayCountRef.current + ITEMS_PER_PAGE;
      displayCountRef.current = newCount;
      setItems(allItemsRef.current.slice(0, newCount));
      setHasMore(allItemsRef.current.length > newCount);
    } finally {
      setLoadingMore(false);
    }
  }, [hasMore, loadingMore]);

  useEffect(() => {
    loadHomeData().catch(() => {
      setBanners([]);
      setItems([]);
      setHasMore(false);
    });
  }, [loadHomeData]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const handleScroll = () => {
      const { scrollHeight, scrollTop, clientHeight } = el;
      if (scrollHeight - scrollTop - clientHeight < 300) {
        handleLoadMore();
      }
    };
    el.addEventListener('scroll', handleScroll, { passive: true });
    return () => el.removeEventListener('scroll', handleScroll);
  }, [handleLoadMore]);

  const isRecommend = activeTab === 'recommend';

  const navHeight = isRecommend ? 44 : 88;

  return (
    <div
      className="relative w-full h-full flex flex-col overflow-hidden"
      data-primary-page="home"
      style={{ background: isRecommend ? '#000' : 'linear-gradient(to bottom, #F8F9FB, #fff)' }}
    >
      {/* ===== 顶部导航区域 ===== */}
      <div
        className="absolute top-0 left-0 right-0 z-50 w-full"
        style={{
          background: isRecommend ? 'transparent' : 'rgba(255,255,255,0.97)',
          backdropFilter: isRecommend ? 'none' : 'blur(10px)',
        }}
      >
        {/* 第一行：Logo 左 / Tab 居中 / 消息图标右 */}
        <div className="flex items-center h-[44px] px-3">
          {/* 左：Logo */}
          <div className="flex items-center gap-1.5 w-[72px] flex-shrink-0">
            <img
              src="/logo.png"
              alt="YXShop"
              className="w-7 h-7 rounded-lg flex-shrink-0"
              style={{ boxShadow: '0 2px 6px rgba(255,107,0,0.35)' }}
            />
            {!isRecommend && (
              <span
                className="text-[13px] font-bold tracking-wide leading-none"
                style={{ color: '#FF6B00' }}
              >YX</span>
            )}
          </div>

          {/* 中：Tab 切换（绝对居中） */}
          <div className="flex-1 flex items-center justify-center">
            <div
              className="flex items-center rounded-full p-[3px]"
              style={{
                background: isRecommend ? 'rgba(255,255,255,0.15)' : '#F3F4F6',
              }}
            >
              {(['home', 'recommend'] as HomeTab[]).map(tab => {
                const label = tab === 'home' ? '首页' : '推荐';
                const isActive = activeTab === tab;
                return (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className="relative px-6 py-1 rounded-full text-sm font-medium transition-all duration-200 active:opacity-80"
                    style={{
                      background: isActive
                        ? isRecommend ? 'rgba(255,255,255,0.25)' : '#fff'
                        : 'transparent',
                      color: isActive
                        ? isRecommend ? '#fff' : '#FF6B00'
                        : isRecommend ? 'rgba(255,255,255,0.55)' : '#999',
                      boxShadow: isActive && !isRecommend ? '0 1px 6px rgba(0,0,0,0.10)' : 'none',
                    }}
                  >
                    {label}
                    {isActive && !isRecommend && (
                      <span
                        className="absolute bottom-[3px] left-1/2 -translate-x-1/2 w-3 h-[2px] rounded-full"
                        style={{ background: '#FF6B00' }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 右：消息入口 */}
          <div className="w-[72px] flex-shrink-0 flex justify-end">
            <button
              onClick={() => navigate('/messages')}
              className="w-8 h-8 flex items-center justify-center active:opacity-70 relative"
            >
              <i className={`ri-message-3-line text-[22px] ${isRecommend ? 'text-white' : 'text-[#444]'}`} />
              <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-[#FF4D4F] rounded-full border border-white" />
            </button>
          </div>
        </div>

        {/* 第二行：搜索框（仅首页模式显示） */}
        {!isRecommend && (
          <div className="flex items-center gap-2 px-4 pb-2">
            <SearchHotKeyword onClick={() => navigate('/search')} />
          </div>
        )}
      </div>

      {/* ===== 内容区域 ===== */}
      {activeTab === 'home' ? (
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto scrollbar-hide"
          style={{
            paddingTop: `${navHeight + 4}px`,
            paddingBottom: '16px',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {refreshing && (
            <div className="flex justify-center py-2 bg-white/90 backdrop-blur-sm">
              <div className="flex items-center gap-2">
                <i className="ri-loader-4-line text-[#FF6B00] animate-spin" />
                <span className="text-xs text-[#666]">刷新中...</span>
              </div>
            </div>
          )}
          {banners.length > 0 && (
            <div className="mb-2">
              <Banner banners={banners} />
            </div>
          )}
          <div className="mb-2">
            <ChannelGrid />
          </div>
          <div className="px-3">
            <MasonryGrid items={items} columnCount={2} gap={10} />
          </div>
          <div className="flex justify-center py-5">
            {loadingMore ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-[#FF6B00] border-t-transparent rounded-full animate-spin" />
                <span className="text-xs text-[#999]">加载中...</span>
              </div>
            ) : !hasMore && items.length > 0 ? (
              <span className="text-xs text-[#999]">— 已经到底啦 —</span>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="flex-1 relative" style={{ paddingTop: `${navHeight}px` }}>
          <ReelFeed pageActive={location.pathname === '/' && activeTab === 'recommend'} />
        </div>
      )}
    </div>
  );
}

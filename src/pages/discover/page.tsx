import * as React from 'react';
import { useState, useRef, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/feature/Navbar';
import { contentApi } from '../../api';
import type { ActivityVo, ShopVo, TopicVo } from '../../types/backend';

const discoverTabs = [
  { id: 'recommend', label: '推荐' },
  { id: 'hot', label: '热门' },
  { id: 'new', label: '新品' },
];

interface DiscoverTopicCard {
  id: string;
  title: string;
  author: string;
  avatar: string;
  image: string;
  likes: number;
  comments: number;
  views: number;
  publishTime: string;
}

function formatPublishedTime(value?: string) {
  if (!value) return '';
  const time = new Date(value).getTime();
  if (Number.isNaN(time)) return '';
  const diff = Date.now() - time;
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;
  if (diff < hour) return `${Math.max(1, Math.floor(diff / minute))}分钟前`;
  if (diff < day) return `${Math.floor(diff / hour)}小时前`;
  if (diff < day * 30) return `${Math.floor(diff / day)}天前`;
  return new Date(value).toLocaleDateString();
}

function toDiscoverTopic(topic: TopicVo): DiscoverTopicCard {
  return {
    id: String(topic.id),
    title: topic.title,
    author: topic.authorName || '平台用户',
    avatar: topic.authorAvatar || '',
    image: topic.coverImage || '',
    likes: topic.likes || 0,
    comments: 0,
    views: topic.views || 0,
    publishTime: formatPublishedTime(topic.publishedAt),
  };
}

export default function DiscoverPage() {
  const [activeTab, setActiveTab] = React.useState('recommend');
  const navigate = useNavigate();
  const [activities, setActivities] = useState<ActivityVo[]>([]);
  const [brands, setBrands] = useState<ShopVo[]>([]);
  const [recommendTopics, setRecommendTopics] = useState<DiscoverTopicCard[]>([]);
  const [hotTopics, setHotTopics] = useState<DiscoverTopicCard[]>([]);
  const [newTopics, setNewTopics] = useState<DiscoverTopicCard[]>([]);

  const tabKeys = discoverTabs.map((t) => t.id);
  const currentTabIndex = tabKeys.indexOf(activeTab);

  const tabContentRef = useRef<HTMLDivElement>(null);
  const tabInnerRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const gestureState = useRef<'pending' | 'tab' | 'child' | 'v'>('pending');
  const currentTabIndexRef = useRef(currentTabIndex);
  const dragOffsetRef = useRef(0);
  const animatingRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);
  const [pageWidth, setPageWidth] = useState(0);

  currentTabIndexRef.current = currentTabIndex;

  useEffect(() => {
    let mounted = true;
    contentApi.discover({ topicLimit: 12, activityLimit: 6, brandLimit: 20 })
      .then((payload) => {
        if (!mounted) return;
        setActivities(((payload.activities as ActivityVo[]) || []));
        setBrands(((payload.brands as ShopVo[]) || []));
        setRecommendTopics((((payload.recommendTopics as TopicVo[]) || []).map(toDiscoverTopic)));
        setHotTopics((((payload.hotTopics as TopicVo[]) || []).map(toDiscoverTopic)));
        setNewTopics((((payload.newTopics as TopicVo[]) || []).map(toDiscoverTopic)));
      })
      .catch(() => undefined);
    return () => {
      mounted = false;
    };
  }, []);

  const activityCards = activities.map((activity) => ({
    id: activity.id,
    image: activity.image || '',
    title: activity.title,
    subtitle: activity.subtitle || activity.discountText || '',
    tag: activity.tag || activity.type || '活动',
    // hotPercent 表示已售百分比，剩余库存 = 100 - hotPercent
    soldPercent: activity.hotPercent || 0,
    remainPercent: 100 - (activity.hotPercent || 0),
    participants: activity.participants || 0,
  }));

  const brandCards = brands.map((brand) => ({
    id: brand.shopId,
    logo: brand.logo || brand.avatar || brand.shopImage || '',
    name: brand.displayName || brand.shopName,
    description: brand.shopDescription || brand.location || '',
    followers: brand.followers || 0,
  }));

  const H_THRESHOLD = 12;
  const RATIO_THRESHOLD = 1.5;
  const SWITCH_THRESHOLD = 60;

  useEffect(() => {
    const el = tabContentRef.current;
    if (!el) return;

    const updateWidth = () => {
      setPageWidth(el.clientWidth || window.innerWidth);
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    window.addEventListener('resize', updateWidth);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateWidth);
    };
  }, []);

  const isInsideHScrollable = (target: HTMLElement): boolean => {
    let el: HTMLElement | null = target;
    while (el && el !== tabContentRef.current) {
      const style = window.getComputedStyle(el);
      const ox = style.overflowX;
      if ((ox === 'auto' || ox === 'scroll') && el.scrollWidth > el.clientWidth + 1) {
        return true;
      }
      el = el.parentElement;
    }
    return false;
  };

  const setInnerTransform = useCallback((offset: number, animated: boolean) => {
    const el = tabInnerRef.current;
    if (!el || pageWidth === 0) return;
    const x = -currentTabIndexRef.current * pageWidth + offset;
    el.style.transition = animated ? 'transform 0.3s cubic-bezier(0.25,0.46,0.45,0.94)' : 'none';
    el.style.transform = `translate3d(${x}px,0,0)`;
  }, [pageWidth]);

  const switchTab = useCallback((newIndex: number) => {
    if (newIndex < 0 || newIndex >= tabKeys.length) return;
    const el = tabInnerRef.current;
    if (el && pageWidth > 0) {
      el.style.transition = 'transform 0.3s cubic-bezier(0.25,0.46,0.45,0.94)';
      el.style.transform = `translate3d(${-newIndex * pageWidth}px,0,0)`;
    }
    setActiveTab(tabKeys[newIndex]);
  }, [pageWidth, tabKeys]);

  useEffect(() => {
    const el = tabInnerRef.current;
    if (!el || pageWidth === 0) return;
    el.style.transition = 'transform 0.3s cubic-bezier(0.25,0.46,0.45,0.94)';
    el.style.transform = `translate3d(${-currentTabIndex * pageWidth}px,0,0)`;
  }, [currentTabIndex, pageWidth]);

  const handleTouchStart = useCallback((e: TouchEvent) => {
    if (animatingRef.current) {
      gestureState.current = 'child';
      return;
    }
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    gestureState.current = 'pending';
    dragOffsetRef.current = 0;
  }, []);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (gestureState.current === 'child' || gestureState.current === 'v') return;

    const dx = e.touches[0].clientX - touchStartX.current;
    const dy = e.touches[0].clientY - touchStartY.current;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    if (gestureState.current === 'pending') {
      if (absDx < 5 && absDy < 5) return;

      if (absDy > absDx) {
        gestureState.current = 'v';
        return;
      }

      if (absDx >= H_THRESHOLD && absDx > absDy * RATIO_THRESHOLD) {
        if (isInsideHScrollable(e.target as HTMLElement)) {
          gestureState.current = 'child';
          return;
        }

        const idx = currentTabIndexRef.current;
        if ((dx > 0 && idx === 0) || (dx < 0 && idx === tabKeys.length - 1)) {
          gestureState.current = 'child';
          return;
        }

        gestureState.current = 'tab';
      } else if (absDx <= absDy * RATIO_THRESHOLD) {
        gestureState.current = 'child';
        return;
      } else {
        return;
      }
      if (gestureState.current !== 'tab') return;
    }

    const idx = currentTabIndexRef.current;
    const canLeft = idx < tabKeys.length - 1;
    const canRight = idx > 0;
    if (dx < 0 && !canLeft) {
      gestureState.current = 'child';
      setIsDragging(false);
      setInnerTransform(0, true);
      return;
    }
    if (dx > 0 && !canRight) {
      gestureState.current = 'child';
      setIsDragging(false);
      setInnerTransform(0, true);
      return;
    }

    e.stopPropagation();
    e.preventDefault();

    const clamped = Math.max(-pageWidth, Math.min(pageWidth, dx));
    dragOffsetRef.current = clamped;
    setIsDragging(true);
    setInnerTransform(clamped, false);
  }, [pageWidth, tabKeys.length, setInnerTransform]);

  const handleTouchEnd = useCallback((e: TouchEvent) => {
    if (gestureState.current !== 'tab') {
      gestureState.current = 'pending';
      setIsDragging(false);
      return;
    }
    e.stopPropagation();
    gestureState.current = 'pending';

    const offset = dragOffsetRef.current;
    const idx = currentTabIndexRef.current;
    let nextIndex = idx;

    if (offset < -SWITCH_THRESHOLD && idx < tabKeys.length - 1) nextIndex = idx + 1;
    else if (offset > SWITCH_THRESHOLD && idx > 0) nextIndex = idx - 1;

    dragOffsetRef.current = 0;
    setIsDragging(false);

    if (nextIndex !== idx) {
      animatingRef.current = true;
      switchTab(nextIndex);
      setTimeout(() => {
        animatingRef.current = false;
      }, 320);
    } else {
      setInnerTransform(0, true);
    }
  }, [tabKeys.length, switchTab, setInnerTransform]);

  useEffect(() => {
    const el = tabContentRef.current;
    if (!el) return;
    el.addEventListener('touchstart', handleTouchStart, { passive: true });
    el.addEventListener('touchmove', handleTouchMove, { passive: false });
    el.addEventListener('touchend', handleTouchEnd, { passive: false });
    return () => {
      el.removeEventListener('touchstart', handleTouchStart);
      el.removeEventListener('touchmove', handleTouchMove);
      el.removeEventListener('touchend', handleTouchEnd);
    };
  }, [handleTouchStart, handleTouchMove, handleTouchEnd]);

  const distributeTopics = (topics: DiscoverTopicCard[]) => {
    const col1: DiscoverTopicCard[] = [];
    const col2: DiscoverTopicCard[] = [];
    const heights = [0, 0];
    topics.forEach((topic) => {
      const isPortrait = topic.image.includes('portrait');
      const isLandscape = topic.image.includes('landscape');
      const estimatedHeight = isPortrait ? 320 : isLandscape ? 220 : 270;
      if (heights[0] <= heights[1]) {
        col1.push(topic);
        heights[0] += estimatedHeight;
      } else {
        col2.push(topic);
        heights[1] += estimatedHeight;
      }
    });
    return [col1, col2] as const;
  };

  const renderTopicCard = (topic: DiscoverTopicCard) => (
    <button
      type="button"
      key={topic.id}
      className="bg-white rounded-xl overflow-hidden shadow-sm active:opacity-80 transition-opacity mb-2.5 cursor-pointer text-left w-full appearance-none border-0 p-0"
      onClick={() => navigate(`/topic/${topic.id}`)}
      onContextMenu={(e) => e.preventDefault()}
      style={{ touchAction: 'manipulation' }}
    >
      <div className="relative w-full overflow-hidden">
        <img
          src={topic.image}
          alt={topic.title}
          loading="lazy"
          draggable={false}
          className="w-full h-auto object-cover object-top pointer-events-none select-none"
        />
      </div>
      <div className="px-2.5 pt-2 pb-2.5">
        <h4 className="text-[12px] font-medium text-[#333] mb-2 line-clamp-2 leading-relaxed">
          {topic.title}
        </h4>
        <div className="flex items-center gap-1.5 mb-1.5">
          {topic.avatar ? (
            <img
              src={topic.avatar}
              alt={topic.author}
              loading="lazy"
              draggable={false}
              className="w-5 h-5 rounded-full object-cover flex-shrink-0 pointer-events-none select-none"
            />
          ) : (
            <div className="w-5 h-5 rounded-full bg-[#FFE8D6] flex-shrink-0 flex items-center justify-center">
              <i className="ri-user-line text-[11px] text-[#FF6B00]" />
            </div>
          )}
          <span className="text-[10px] text-[#666] truncate flex-1 min-w-0">{topic.author}</span>
          <span className="text-[10px] text-[#bbb] flex-shrink-0 whitespace-nowrap">{topic.publishTime}</span>
        </div>
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-0.5">
            <i className="ri-eye-line text-[10px] text-[#bbb]"></i>
            <span className="text-[10px] text-[#bbb]">{topic.views >= 10000 ? `${(topic.views / 10000).toFixed(1)}w` : topic.views}</span>
          </div>
          <div className="flex items-center gap-0.5">
            <i className="ri-heart-line text-[10px] text-[#bbb]"></i>
            <span className="text-[10px] text-[#bbb]">{topic.likes >= 10000 ? `${(topic.likes / 10000).toFixed(1)}w` : topic.likes}</span>
          </div>
          <div className="flex items-center gap-0.5">
            <i className="ri-chat-1-line text-[10px] text-[#bbb]"></i>
            <span className="text-[10px] text-[#bbb]">{topic.comments >= 10000 ? `${(topic.comments / 10000).toFixed(1)}w` : topic.comments}</span>
          </div>
        </div>
      </div>
    </button>
  );

  const [recCol1, recCol2] = distributeTopics(recommendTopics.slice(0, 6));
  const [hotCol1, hotCol2] = distributeTopics(hotTopics.slice(0, 6));
  const [newCol1, newCol2] = distributeTopics(newTopics.slice(0, 6));

  return (
    <div className="w-full h-full bg-[#F5F5F5] flex flex-col relative">
      <Navbar showBack={false} showSearch={false} showMessage={false} variant="default" title="发现" sticky={true} />

      <div className="bg-white border-b border-[#F0F0F0] flex-shrink-0">
        <div className="flex items-center justify-center gap-6 px-3 py-2">
          {discoverTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => switchTab(tabKeys.indexOf(tab.id))}
              className="relative pb-1.5 transition-colors"
            >
              <span className={`text-sm font-medium ${activeTab === tab.id ? 'text-[#FF6B00]' : 'text-[#666666]'}`}>
                {tab.label}
              </span>
              {activeTab === tab.id && (
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-[#FF6B00] rounded-full" />
              )}
            </button>
          ))}
        </div>
      </div>

      <div ref={tabContentRef} className="flex-1 relative overflow-hidden" style={{ overflowX: 'hidden' }}>
        <div
          ref={tabInnerRef}
          className="flex h-full"
          style={{
            width: pageWidth > 0 ? `${tabKeys.length * pageWidth}px` : `${tabKeys.length * 100}%`,
            willChange: 'transform',
            transform: `translate3d(-${currentTabIndex * 100}%,0,0)`,
            pointerEvents: isDragging ? 'none' : 'auto',
            alignItems: 'stretch',
          }}
        >
          <div
            style={{
              width: pageWidth > 0 ? `${pageWidth}px` : '100%',
              flexShrink: 0,
              WebkitOverflowScrolling: 'touch',
            }}
            className="h-full overflow-y-auto scrollbar-hide px-4 pb-4"
          >
            <section className="mb-5 mt-2">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-semibold text-[#333]">活动专区</h2>
                <button className="flex items-center gap-0.5 text-xs text-[#999] active:text-[#FF6B00]" onClick={() => navigate('/activity')}>
                  <span>更多</span><i className="ri-arrow-right-s-line text-sm"></i>
                </button>
              </div>
              <div className="flex gap-3 overflow-x-auto scrollbar-hide -mx-4 px-4 pb-1">
                {activityCards.map((activity) => (
                  <div
                    key={activity.id}
                    onClick={() => navigate(`/activity/${activity.id}`)}
                    className="flex-shrink-0 w-[200px] bg-white rounded-xl overflow-hidden shadow-sm active:scale-[0.98] transition-transform cursor-pointer"
                  >
                    <div className="relative w-full h-[100px]">
                      <img src={activity.image} alt={activity.title} className="w-full h-full object-cover object-top" />
                      <div className="absolute top-2 left-2 bg-[#FF4D4F] text-white text-[9px] px-1.5 py-0.5 rounded">{activity.tag}</div>
                    </div>
                    <div className="p-2.5">
                      <h3 className="text-xs font-semibold text-[#333] truncate mb-1">{activity.title}</h3>
                      <p className="text-[10px] text-[#999] truncate mb-2">{activity.subtitle}</p>
                      <div className="flex items-center justify-between">
                        <span className={`text-[10px] font-medium ${activity.remainPercent <= 20 ? 'text-[#FF4D4F]' : activity.remainPercent <= 50 ? 'text-[#FF7A00]' : 'text-[#52C41A]'}`}>
                          库存剩余{activity.remainPercent}%
                        </span>
                        <span className="text-[10px] text-[#999]">{activity.participants >= 10000 ? `${(activity.participants / 10000).toFixed(1)}万人` : `${activity.participants}人`}</span>
                      </div>
                      <div className="relative w-full h-1 bg-[#F5F5F5] rounded-full overflow-hidden mt-1.5">
                        <div
                          className="absolute left-0 top-0 h-full rounded-full"
                          style={{
                            width: `${activity.remainPercent}%`,
                            background: activity.remainPercent <= 20
                              ? 'linear-gradient(90deg,#FF4D4F 0%,#FF7A45 100%)'
                              : activity.remainPercent <= 50
                              ? 'linear-gradient(90deg,#FF7A00 0%,#FFA940 100%)'
                              : 'linear-gradient(90deg,#52C41A 0%,#73D13D 100%)',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-semibold text-[#333]">品牌推荐</h2>
                <button onClick={() => navigate('/brand')} className="text-xs text-[#999] flex items-center gap-0.5 active:text-[#FF6B00]">
                  更多<i className="ri-arrow-right-s-line text-sm"></i>
                </button>
              </div>
              <div className="flex gap-3 overflow-x-auto scrollbar-hide -mx-4 px-4 pb-1">
                {brandCards.map((brand) => (
                  <div
                    key={String(brand.id)}
                    onClick={() => navigate(`/shop/${brand.id}`)}
                    className="flex-shrink-0 w-[120px] cursor-pointer active:scale-[0.97] transition-transform"
                  >
                    <div className="bg-white rounded-2xl p-3 shadow-sm border border-[#F0F0F0] flex flex-col items-center">
                      <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-[#F0F0F0] flex-shrink-0 mb-2">
                        <img src={brand.logo} alt={brand.name} className="w-full h-full object-cover" />
                      </div>
                      <p className="text-[12px] font-semibold text-[#333] truncate w-full text-center leading-tight">{brand.name}</p>
                      <p className="text-[10px] text-[#999] truncate w-full text-center mt-0.5">{brand.description}</p>
                      <div className="flex items-center gap-0.5 mt-1.5">
                        <i className="ri-user-heart-line text-[10px] text-[#bbb]"></i>
                        <span className="text-[9px] text-[#bbb]">{brand.followers >= 10000 ? `${(brand.followers / 10000).toFixed(1)}万粉丝` : `${brand.followers}粉丝`}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-semibold text-[#333]">热门话题</h2>
              </div>
              <div className="flex gap-2.5 w-full">
                <div className="flex-1 flex flex-col min-w-0">{recCol1.map(renderTopicCard)}</div>
                <div className="flex-1 flex flex-col min-w-0">{recCol2.map(renderTopicCard)}</div>
              </div>
            </section>
          </div>

          <div
            style={{
              width: pageWidth > 0 ? `${pageWidth}px` : '100%',
              flexShrink: 0,
              WebkitOverflowScrolling: 'touch',
            }}
            className="h-full overflow-y-auto scrollbar-hide px-4 pb-4"
          >
            <section className="mt-2">
              <header className="flex items-center gap-2 mb-3">
                <i className="ri-fire-line text-[#FF4D4F] text-base"></i>
                <h2 className="text-base font-semibold text-[#333]">热门内容</h2>
                <span className="text-[10px] text-[#999] ml-1">按热度排序</span>
              </header>
              <div className="flex gap-2.5 w-full">
                <div className="flex-1 flex flex-col min-w-0">{hotCol1.map(renderTopicCard)}</div>
                <div className="flex-1 flex flex-col min-w-0">{hotCol2.map(renderTopicCard)}</div>
              </div>
            </section>
          </div>

          <div
            style={{
              width: pageWidth > 0 ? `${pageWidth}px` : '100%',
              flexShrink: 0,
              WebkitOverflowScrolling: 'touch',
            }}
            className="h-full overflow-y-auto scrollbar-hide px-4 pb-4"
          >
            <section className="mt-2 mb-5">
              <header className="flex items-center gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <i className="ri-sparkling-line text-[#FF6B00] text-base"></i>
                  <h2 className="text-base font-semibold text-[#333]">新品首发</h2>
                </div>
                <button className="flex items-center gap-0.5 text-xs text-[#999] active:text-[#FF6B00]" onClick={() => navigate('/activity')}>
                  <span>更多</span><i className="ri-arrow-right-s-line text-sm"></i>
                </button>
              </header>
              <div className="flex gap-3 overflow-x-auto scrollbar-hide -mx-4 px-4 pb-1">
                {activityCards.map((activity) => (
                  <div
                    key={activity.id}
                    onClick={() => navigate(`/activity/${activity.id}`)}
                    className="flex-shrink-0 w-[200px] bg-white rounded-xl overflow-hidden shadow-sm active:scale-[0.98] transition-transform cursor-pointer"
                  >
                    <div className="relative w-full h-[100px]">
                      <img src={activity.image} alt={activity.title} className="w-full h-full object-cover object-top" />
                      <div className="absolute top-2 left-2 bg-[#FF6B00] text-white text-[9px] px-1.5 py-0.5 rounded">{activity.tag}</div>
                    </div>
                    <div className="p-2.5">
                      <h3 className="text-xs font-semibold text-[#333] truncate mb-1">{activity.title}</h3>
                      <p className="text-[10px] text-[#999] truncate mb-2">{activity.subtitle}</p>
                      <div className="flex items-center justify-between">
                        <span className={`text-[10px] font-medium ${activity.remainPercent <= 20 ? 'text-[#FF4D4F]' : activity.remainPercent <= 50 ? 'text-[#FF7A00]' : 'text-[#52C41A]'}`}>
                          库存剩余{activity.remainPercent}%
                        </span>
                        <span className="text-[10px] text-[#999]">{activity.participants >= 10000 ? `${(activity.participants / 10000).toFixed(1)}万人` : `${activity.participants}人`}</span>
                      </div>
                      <div className="relative w-full h-1 bg-[#F0F4FF] rounded-full overflow-hidden mt-1.5">
                        <div
                          className="absolute left-0 top-0 h-full rounded-full"
                          style={{
                            width: `${activity.remainPercent}%`,
                            background: activity.remainPercent <= 20 ? '#FF4D4F' : activity.remainPercent <= 50 ? '#FF7A00' : '#52C41A',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
            <section>
              <header className="flex items-center gap-2 mb-3">
                <i className="ri-price-tag-3-line text-[#FF6B00] text-base"></i>
                <h2 className="text-base font-semibold text-[#333]">新品种草</h2>
              </header>
              <div className="flex gap-2.5 w-full">
                <div className="flex-1 flex flex-col min-w-0">{newCol1.map(renderTopicCard)}</div>
                <div className="flex-1 flex flex-col min-w-0">{newCol2.map(renderTopicCard)}</div>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* 发帖 FAB */}
      <button
        onClick={() => navigate('/post')}
        className="absolute bottom-20 right-4 z-30 w-12 h-12 rounded-full shadow-lg flex items-center justify-center active:scale-95 transition-transform"
        style={{ background: 'linear-gradient(135deg, #FF6B00 0%, #FF8A3D 100%)' }}
        aria-label="发帖"
      >
        <i className="ri-add-line text-white text-2xl" />
      </button>
    </div>
  );
}

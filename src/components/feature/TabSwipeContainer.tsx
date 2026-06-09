import React, { useRef, useCallback, useEffect, useState, Suspense, lazy } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import TabBar from './TabBar';

const TAB_ROUTES = ['/', '/discover', '/cart', '/messages', '/profile'];

const HomePage = lazy(() => import('../../pages/home/page'));
const DiscoverPage = lazy(() => import('../../pages/discover/page'));
const CartPage = lazy(() => import('../../pages/cart/page'));
const MessagesPage = lazy(() => import('../../pages/messages/page'));
const ProfilePage = lazy(() => import('../../pages/profile/page'));

const TAB_PAGES = [HomePage, DiscoverPage, CartPage, MessagesPage, ProfilePage];

const PageFallback = () => (
  <div className="flex items-center justify-center w-full h-full">
    <div className="w-10 h-10 border-4 border-[#FF6B00] border-t-transparent rounded-full animate-spin" />
  </div>
);

/** 检查元素是否在可横向滚动的容器内（且该容器还有剩余可滚动空间） */
function isInsideHScrollable(target: HTMLElement, boundary: HTMLElement): boolean {
  let el: HTMLElement | null = target;
  while (el && el !== boundary) {
    const style = window.getComputedStyle(el);
    const ox = style.overflowX;
    if ((ox === 'auto' || ox === 'scroll') && el.scrollWidth > el.clientWidth + 1) {
      return true;
    }
    el = el.parentElement;
  }
  return false;
}

function isInsideSwipeLock(target: HTMLElement, boundary: HTMLElement): boolean {
  let el: HTMLElement | null = target;
  while (el && el !== boundary) {
    if (el.dataset.swipeLock === 'true') {
      return true;
    }
    el = el.parentElement;
  }
  return false;
}

export default function TabSwipeContainer() {
  const location = useLocation();
  const navigate = useNavigate();

  const currentIndex = TAB_ROUTES.indexOf(location.pathname);
  const [activeIndex, setActiveIndex] = useState(() => Math.max(0, TAB_ROUTES.indexOf(location.pathname)));
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [pageWidth, setPageWidth] = useState(0);

  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  // 'pending'=尚未判断, 'page'=锁定为页面切换, 'child'=交给子元素, 'v'=纵向滚动
  const gestureState = useRef<'pending' | 'page' | 'child' | 'v'>('pending');
  const activeIndexRef = useRef(activeIndex);
  const dragOffsetRef = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const animatingRef = useRef(false);

  // 判断阈值
  const H_THRESHOLD = 30;   // 横向位移超过此值才考虑页面切换
  const RATIO_THRESHOLD = 2; // 横向/纵向比例超过此值才认为是横向手势

  activeIndexRef.current = activeIndex;

  useEffect(() => {
    const el = containerRef.current;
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

  useEffect(() => {
    if (currentIndex !== -1 && currentIndex !== activeIndex && !isDragging) {
      setActiveIndex(currentIndex);
    }
  }, [location.pathname]); // eslint-disable-line

  const setTransform = useCallback((offset: number, animated: boolean) => {
    const el = innerRef.current;
    if (!el || pageWidth === 0) return;
    const x = -activeIndexRef.current * pageWidth + offset;
    el.style.transition = animated ? 'transform 0.32s cubic-bezier(0.25,0.46,0.45,0.94)' : 'none';
    el.style.transform = `translate3d(${x}px,0,0)`;
  }, [pageWidth]);

  const handleTouchStart = useCallback((e: TouchEvent) => {
    if (animatingRef.current) {
      gestureState.current = 'child';
      return;
    }
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    gestureState.current = 'pending';
    dragOffsetRef.current = 0;
    setIsDragging(false);
  }, []);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    // 已确定交给子元素，直接返回
    if (gestureState.current === 'child' || gestureState.current === 'v') return;

    const dx = e.touches[0].clientX - touchStartX.current;
    const dy = e.touches[0].clientY - touchStartY.current;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    if (gestureState.current === 'pending') {
      // 移动量太小，继续等待
      if (absDx < 5 && absDy < 5) return;

      // 纵向优先：纵向比横向大，直接交给子元素
      if (absDy > absDx) {
        gestureState.current = 'v';
        return;
      }

      // 横向手势：需要同时满足两个条件才锁定为页面切换
      // 1. 横向位移超过阈值
      // 2. 横向/纵向比例足够大（说明是明确的横向意图）
      if (absDx >= H_THRESHOLD && absDx > absDy * RATIO_THRESHOLD) {
        // 检查是否在横向可滚动容器内
        const target = e.target as HTMLElement;
        const boundary = containerRef.current!;
        if (isInsideSwipeLock(target, boundary) || isInsideHScrollable(target, boundary)) {
          // 在横向滚动容器内，交给子元素
          gestureState.current = 'child';
          return;
        }
        // 锁定为页面切换
        gestureState.current = 'page';
      } else if (absDx > 0 && absDy > 0) {
        // 有一定移动但还没达到阈值，如果横向比例不够就交给子元素
        if (absDx <= absDy * RATIO_THRESHOLD) {
          gestureState.current = 'child';
          return;
        }
        // 横向比例够但距离不足，继续等待
        return;
      }

      if (gestureState.current !== 'page') return;
    }

    // gestureState === 'page'，处理页面切换拖动
    const idx = activeIndexRef.current;
    const canLeft = idx < TAB_ROUTES.length - 1;
    const canRight = idx > 0;
    if (dx < 0 && !canLeft) return;
    if (dx > 0 && !canRight) return;

    e.preventDefault();
    const clamped = Math.max(-pageWidth, Math.min(pageWidth, dx));
    dragOffsetRef.current = clamped;
    setIsDragging(true);
    setTransform(clamped, false);
  }, [pageWidth, setTransform]);

  const handleTouchEnd = useCallback((_e: TouchEvent) => {
    if (gestureState.current !== 'page') {
      gestureState.current = 'pending';
      setIsDragging(false);
      return;
    }
    gestureState.current = 'pending';

    const offset = dragOffsetRef.current;
    const idx = activeIndexRef.current;
    // 松手阈值：拖动超过 60px 才切换
    const threshold = 60;
    let nextIndex = idx;

    if (offset < -threshold && idx < TAB_ROUTES.length - 1) nextIndex = idx + 1;
    else if (offset > threshold && idx > 0) nextIndex = idx - 1;

    dragOffsetRef.current = 0;
    setIsDragging(false);

    if (nextIndex !== idx) {
      animatingRef.current = true;
      activeIndexRef.current = nextIndex;
      setActiveIndex(nextIndex);
      navigate(TAB_ROUTES[nextIndex]);
      const el = innerRef.current;
      if (el && pageWidth > 0) {
        el.style.transition = 'transform 0.32s cubic-bezier(0.25,0.46,0.45,0.94)';
        el.style.transform = `translate3d(${-nextIndex * pageWidth}px,0,0)`;
      }
      setTimeout(() => { animatingRef.current = false; }, 340);
    } else {
      setTransform(0, true);
    }
  }, [navigate, pageWidth, setTransform]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.addEventListener('touchstart', handleTouchStart, { passive: true });
    el.addEventListener('touchmove', handleTouchMove, { passive: false });
    el.addEventListener('touchend', handleTouchEnd, { passive: true });
    return () => {
      el.removeEventListener('touchstart', handleTouchStart);
      el.removeEventListener('touchmove', handleTouchMove);
      el.removeEventListener('touchend', handleTouchEnd);
    };
  }, [handleTouchStart, handleTouchMove, handleTouchEnd]);

  useEffect(() => {
    const el = innerRef.current;
    if (!el || pageWidth === 0) return;
    el.style.transition = 'transform 0.32s cubic-bezier(0.25,0.46,0.45,0.94)';
    el.style.transform = `translate3d(${-activeIndex * pageWidth}px,0,0)`;
  }, [activeIndex, pageWidth]);

  return (
    <div className="w-full h-full flex flex-col overflow-hidden" ref={containerRef}>
      <div className="flex-1 relative overflow-hidden">
        <div
          ref={innerRef}
          className="absolute top-0 left-0 h-full flex"
          style={{
            width: pageWidth > 0 ? `${TAB_ROUTES.length * pageWidth}px` : `${TAB_ROUTES.length * 100}%`,
            transform: pageWidth > 0 ? `translate3d(${-activeIndex * pageWidth}px,0,0)` : `translate3d(-${activeIndex * 100}%,0,0)`,
            willChange: 'transform',
            // 拖动时禁用子元素指针事件，防止误触链接/按钮
            pointerEvents: isDragging ? 'none' : 'auto',
          }}
        >
          {TAB_PAGES.map((PageComponent, idx) => (
            <div
              key={TAB_ROUTES[idx]}
              className="h-full flex flex-col overflow-hidden"
              style={{ width: pageWidth > 0 ? `${pageWidth}px` : '100%', flexShrink: 0 }}
            >
              <Suspense fallback={<PageFallback />}>
                <PageComponent />
              </Suspense>
            </div>
          ))}
        </div>
      </div>
      <TabBar />
    </div>
  );
}


import { Suspense, useEffect, useRef, useState } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { AppRoutes } from './router';
import ErrorBoundary from './components/base/ErrorBoundary';
import { CartProvider } from './contexts/CartContext';
import { FavoritesProvider } from './contexts/FavoritesContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import TabSwipeContainer from './components/feature/TabSwipeContainer';
import { createNotificationSocket } from './api';

const TAB_PATHS = ['/', '/discover', '/cart', '/messages', '/profile'];

function isTabPage(path: string) {
  return TAB_PATHS.includes(path);
}

function SubPageTransition({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const prevPathRef = useRef(location.pathname);
  const [animDir, setAnimDir] = useState<'in' | 'out' | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const prev = prevPathRef.current;
    const cur = location.pathname;
    if (prev === cur) return;

    const prevIsTab = isTabPage(prev);
    const curIsTab = isTabPage(cur);

    // 一级页面之间切换由 TabSwipeContainer 处理，这里不干预
    if (prevIsTab && curIsTab) {
      prevPathRef.current = cur;
      return;
    }

    if (timerRef.current) clearTimeout(timerRef.current);

    if (!prevIsTab && curIsTab) {
      // 从二级返回一级：二级页面向右滑出
      setAnimDir('out');
      timerRef.current = setTimeout(() => setAnimDir(null), 340);
    } else {
      // 进入二级页面：从右侧滑入
      setAnimDir('in');
      timerRef.current = setTimeout(() => setAnimDir(null), 340);
    }

    prevPathRef.current = cur;
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [location.pathname]);

  const style: React.CSSProperties =
    animDir === 'in'
      ? { animation: 'subSlideIn 0.32s cubic-bezier(0.4,0,0.2,1) forwards' }
      : animDir === 'out'
      ? { animation: 'subSlideOut 0.32s cubic-bezier(0.4,0,0.2,1) forwards' }
      : {};

  return (
    <>
      <style>{`
        @keyframes subSlideIn {
          from { transform: translateX(100%); }
          to   { transform: translateX(0); }
        }
        @keyframes subSlideOut {
          from { transform: translateX(0); }
          to   { transform: translateX(100%); }
        }
      `}</style>
      <div className="w-full h-full" style={{ willChange: 'transform', ...style }}>
        {children}
      </div>
    </>
  );
}

function NotificationSocketBridge() {
  const { isLoggedIn } = useAuth();

  useEffect(() => {
    if (!isLoggedIn) return;
    let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
    let closedByUnmount = false;
    let socket: WebSocket | null = null;

    const connect = () => {
      socket = createNotificationSocket((payload) => {
        window.dispatchEvent(new CustomEvent('yxshop:notification', { detail: payload }));
      }, (status) => {
        if (status === 'close' && !closedByUnmount) {
          reconnectTimer = setTimeout(connect, 5000);
        }
      });
    };

    connect();

    return () => {
      closedByUnmount = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      socket?.close();
    };
  }, [isLoggedIn]);

  return null;
}

function AppContent() {
  const location = useLocation();
  const onTabPage = isTabPage(location.pathname);

  return (
    <div className="w-full h-full relative overflow-hidden">
      {/* 一级页面：横向并列，TabBar 固定，不参与转场 */}
      <TabSwipeContainer />

      {/* 二级页面：覆盖在一级页面上方，带转场动画 */}
      {!onTabPage && (
        <div className="absolute inset-0 z-40 bg-white">
          <SubPageTransition>
            <Suspense
              fallback={
                <div className="flex items-center justify-center w-full h-full">
                  <div className="w-10 h-10 border-4 border-[#FF6B00] border-t-transparent rounded-full animate-spin" />
                </div>
              }
            >
              <AppRoutes />
            </Suspense>
          </SubPageTransition>
        </div>
      )}
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <BrowserRouter basename={__BASE_PATH__}>
          <AuthProvider>
            <NotificationSocketBridge />
            <CartProvider>
              <FavoritesProvider>
                <AppContent />
              </FavoritesProvider>
            </CartProvider>
          </AuthProvider>
        </BrowserRouter>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;

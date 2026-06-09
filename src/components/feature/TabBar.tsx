
import { useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../../contexts/CartContext';

const PRIMARY_ROUTES = ['/', '/category', '/cart', '/discover', '/profile', '/messages'];

export default function TabBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { cartCount } = useCart();

  const shouldShowTabBar = PRIMARY_ROUTES.includes(location.pathname);

  const tabs = [
    { path: '/', icon: 'ri-home-5-line', activeIcon: 'ri-home-5-fill', label: '首页' },
    { path: '/discover', icon: 'ri-compass-3-line', activeIcon: 'ri-compass-3-fill', label: '发现' },
    { path: '/cart', icon: 'ri-shopping-cart-line', activeIcon: 'ri-shopping-cart-fill', label: '购物车', isCenter: true },
    { path: '/messages', icon: 'ri-message-3-line', activeIcon: 'ri-message-3-fill', label: '消息' },
    { path: '/profile', icon: 'ri-user-3-line', activeIcon: 'ri-user-3-fill', label: '我的' },
  ];

  if (!shouldShowTabBar) return null;

  const isCartActive = location.pathname === '/cart';

  return (
    <div
      className="w-full flex-shrink-0 bg-white"
      style={{
        boxShadow: '0 -1px 0 0 #F0F0F0',
        paddingBottom: 'max(0px, env(safe-area-inset-bottom))',
        zIndex: 50,
        position: 'relative',
      }}
    >
      <div className="relative bg-white" style={{ height: '56px' }}>
        <div className="grid grid-cols-5 h-full">
          {tabs.map((tab) => {
            const isActive = location.pathname === tab.path;

            if (tab.isCenter) {
              return (
                <div key={tab.path} className="relative flex flex-col items-center justify-center">
                  {/* 透明占位 */}
                </div>
              );
            }

            return (
              <button
                key={tab.path}
                onClick={() => navigate(tab.path)}
                className="flex flex-col items-center justify-center transition-colors active:bg-[#F5F5F5]"
              >
                <div className="w-6 h-6 flex items-center justify-center">
                  <i
                    className={`${isActive ? tab.activeIcon : tab.icon} text-[22px]`}
                    style={{ color: isActive ? '#FF6B00' : '#AAAAAA' }}
                  />
                </div>
                <span className="text-[10px] mt-[2px]" style={{ color: isActive ? '#FF6B00' : '#AAAAAA' }}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* 购物车突出圆形按钮 */}
        <button
          onClick={() => navigate('/cart')}
          className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center justify-center active:scale-95 transition-transform"
          style={{
            top: '-3px',
            width: '52px',
            height: '52px',
            borderRadius: '50%',
            background: 'linear-gradient(145deg, #FF8C2A, #FF6B00)',
            zIndex: 10,
            boxShadow: '0 4px 14px rgba(255,107,0,0.45)',
          }}
        >
          <div className="relative flex items-center justify-center w-full h-full">
            <i
              className={`${isCartActive ? 'ri-shopping-cart-fill' : 'ri-shopping-cart-line'} text-[24px] text-white`}
            />
            {cartCount > 0 && (
              <div
                className="absolute top-1 right-1 min-w-[16px] h-[16px] bg-[#FF4D4F] rounded-full flex items-center justify-center px-1"
                style={{ border: '1.5px solid #fff' }}
              >
                <span className="text-white text-[9px] font-bold leading-none">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              </div>
            )}
          </div>
        </button>
      </div>
    </div>
  );
}

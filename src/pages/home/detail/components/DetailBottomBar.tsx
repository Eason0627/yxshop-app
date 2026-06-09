
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../../../contexts/CartContext';

interface DetailBottomBarProps {
  shopId: string;
  onAddToCart: () => void;
  onBuyNow: () => void;
}

export default function DetailBottomBar({ shopId, onAddToCart, onBuyNow }: DetailBottomBarProps) {
  const navigate = useNavigate();
  const { cartCount } = useCart();

  return (
    <div
      className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#F0F0F0] px-4 py-2 flex items-center gap-3 z-40"
      style={{ paddingBottom: 'calc(8px + env(safe-area-inset-bottom))' }}
    >
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/shop/' + shopId)} className="flex flex-col items-center gap-0.5 active:opacity-70">
          <i className="ri-store-2-line text-lg text-[#666]"></i>
          <span className="text-[10px] text-[#666]">店铺</span>
        </button>
        <button onClick={() => navigate('/service')} className="flex flex-col items-center gap-0.5 active:opacity-70">
          <i className="ri-customer-service-2-line text-lg text-[#666]"></i>
          <span className="text-[10px] text-[#666]">客服</span>
        </button>
        <button onClick={() => navigate('/cart')} className="flex flex-col items-center gap-0.5 active:opacity-70 relative">
          <i className="ri-shopping-cart-line text-lg text-[#666]"></i>
          <span className="text-[10px] text-[#666]">购物车</span>
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-2 min-w-[16px] h-4 px-1 bg-[#FF4D4F] text-white text-[10px] font-medium rounded-full flex items-center justify-center">
              {cartCount > 99 ? '99+' : cartCount}
            </span>
          )}
        </button>
      </div>
      <div className="flex-1 flex items-center gap-2">
        <button onClick={onAddToCart} className="flex-1 h-10 bg-gradient-to-r from-[#FFB84D] to-[#FF9500] text-white text-sm font-medium rounded-full active:opacity-90">
          加入购物车
        </button>
        <button onClick={onBuyNow} className="flex-1 h-10 bg-gradient-to-r from-[#FF6B6B] to-[#FF4D4F] text-white text-sm font-medium rounded-full active:opacity-90">
          立即购买
        </button>
      </div>
    </div>
  );
}

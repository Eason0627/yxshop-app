import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/feature/Navbar';
import { useCart } from '../../contexts/CartContext';
import MasonryGrid from '../home/components/MasonryGrid';
import CartItemCard from './components/CartItemCard';
import CartBottomBar from './components/CartBottomBar';
import CartSpecDrawer from './components/CartSpecDrawer';
import { productApi } from '../../api';
import type { AppProductVo, ID } from '../../types/backend';

type CartItem = ReturnType<typeof useCart>['cartItems'][number];

interface ShopGroup {
  shopId: ID;
  shopName: string;
  items: CartItem[];
}

function isInvalidCartItem(item: CartItem) {
  return item.invalid === 1 || item.stock === 0;
}

function toWaterfallItem(product: AppProductVo) {
  return {
    id: String(product.id),
    type: 'guessLike' as const,
    name: product.name,
    price: Number(product.price || 0),
    originalPrice: product.originalPrice,
    image: product.mainImage || '',
    imageRatio: 1,
    tag: product.tag || '猜你喜欢',
    tagColor: product.tagColor || '#FA8C16',
    tagBg: product.tagBg || '#FFF7E6',
    shopId: product.shopId ? String(product.shopId) : undefined,
    shopName: product.shopName,
    shopAvatar: product.shopLogo,
    sales: product.sales,
    likes: product.likes,
  };
}

export default function CartPage() {
  const navigate = useNavigate();
  const {
    cartItems,
    removeFromCart,
    updateQuantity,
    toggleSelect,
    selectAll,
    updateItemSpecs,
    clearInvalid,
  } = useCart();

  const [isAllSelected, setIsAllSelected] = useState(false);
  const [hasMoreRecommend, setHasMoreRecommend] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  // 长按批量选择模式
  const [isBatchMode, setIsBatchMode] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const [showInvalidSection, setShowInvalidSection] = useState(true);

  // 规格抽屉状态
  const [specDrawerVisible, setSpecDrawerVisible] = useState(false);
  const [specDrawerItem, setSpecDrawerItem] = useState<CartItem | null>(null);

  const handleSpecClick = (item: CartItem) => {
    setSpecDrawerItem(item);
    setSpecDrawerVisible(true);
  };

  const handleSpecConfirm = (newSpecs: string) => {
    if (specDrawerItem) {
      updateItemSpecs(specDrawerItem.id, newSpecs);
    }
    setSpecDrawerVisible(false);
    setSpecDrawerItem(null);
  };

  const handleSpecClose = () => {
    setSpecDrawerVisible(false);
    setSpecDrawerItem(null);
  };

  // 长按进入批量选择模式
  const handleLongPress = () => {
    setIsBatchMode(true);
  };

  // 退出批量选择模式
  const exitBatchMode = () => {
    setIsBatchMode(false);
  };

  const [recommendItems, setRecommendItems] = useState<ReturnType<typeof toWaterfallItem>[]>([]);
  const [recommendPage, setRecommendPage] = useState(1);

  const loadMoreRecommend = useCallback(async () => {
    if (isLoadingMore || !hasMoreRecommend) return;
    setIsLoadingMore(true);
    try {
      const result = await productApi.recommendations({
        scene: cartItems.length > 0 ? 'cart' : 'empty_cart',
        pageNum: recommendPage,
        pageSize: 8,
      });
      const nextItems = (result.records || result.list || result.rows || []).map(toWaterfallItem);
      if (nextItems.length) {
        setRecommendItems((prev) => [...prev, ...nextItems]);
      }
      setRecommendPage((prev) => prev + 1);
      const total = Number(result.total || 0);
      if (nextItems.length < 8 || (total > 0 && recommendItems.length + nextItems.length >= total)) {
        setHasMoreRecommend(false);
      }
    } catch (e) {
      setHasMoreRecommend(false);
    } finally {
      setIsLoadingMore(false);
    }
  }, [cartItems.length, hasMoreRecommend, isLoadingMore, recommendItems.length, recommendPage]);

  useEffect(() => {
    setRecommendItems([]);
    setRecommendPage(1);
    setHasMoreRecommend(true);
  }, [cartItems.length]);

  useEffect(() => {
    if (recommendItems.length === 0 && hasMoreRecommend && !isLoadingMore) {
      loadMoreRecommend();
    }
  }, [hasMoreRecommend, isLoadingMore, loadMoreRecommend, recommendItems.length]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const handleScroll = () => {
      if (el.scrollHeight - el.scrollTop - el.clientHeight < 300) {
        loadMoreRecommend();
      }
    };
    el.addEventListener('scroll', handleScroll, { passive: true });
    return () => el.removeEventListener('scroll', handleScroll);
  }, [loadMoreRecommend]);

  const { validItems, invalidItems } = useMemo(() => ({
    validItems: cartItems.filter((item) => !isInvalidCartItem(item)),
    invalidItems: cartItems.filter(isInvalidCartItem),
  }), [cartItems]);

  useEffect(() => {
    setIsAllSelected(validItems.length > 0 && validItems.every((i) => i.selected === 1));
  }, [validItems]);

  const handleSelectAll = () => selectAll(!isAllSelected);

  const handleQuantityChange = (id: ID, delta: number) => {
    const item = cartItems.find((i) => String(i.id) === String(id));
    if (item) {
      const newQty = item.quantity + delta;
      if (newQty < 1) return;
      updateQuantity(id, newQty);
    }
  };

  const selectedItems = validItems.filter((i) => i.selected === 1);
  const totalPrice = selectedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const selectedCount = selectedItems.reduce((sum, i) => sum + i.quantity, 0);
  const totalSaved = selectedItems.reduce(
    (sum, i) => sum + ((i.originalPrice || i.price) - i.price) * i.quantity,
    0
  );

  const handleCheckout = () => {
    if (selectedItems.length === 0) {
      const toast = document.createElement('div');
      toast.className =
        'fixed top-20 left-1/2 -translate-x-1/2 bg-gray-800/90 text-white px-6 py-3 rounded-full text-sm z-[999] backdrop-blur-sm';
      toast.textContent = '请选择要结算的商品';
      document.body.appendChild(toast);
      setTimeout(() => toast.remove(), 2000);
      return;
    }
    navigate('/order/confirm', {
      state: { items: selectedItems, from: 'cart' },
    });
  };

  const handleBatchDelete = async () => {
    const selectedIds = validItems.filter((item) => item.selected === 1).map((item) => item.id);
    await Promise.all(selectedIds.map(removeFromCart));
    if (isBatchMode && selectedIds.length > 0) {
      setIsBatchMode(false);
    }
  };

  const handleClearInvalid = async () => {
    await clearInvalid();
    setShowInvalidSection(false);
  };

  const shopGroups: ShopGroup[] = [];
  validItems.forEach((item) => {
    const shopId = item.shopId || 'shop_default';
    const shopName = item.shopName || '默认店铺';
    const group = shopGroups.find((g) => g.shopId === shopId);
    if (group) {
      group.items.push(item);
    } else {
      shopGroups.push({ shopId, shopName, items: [item] });
    }
  });

  const hasItems = validItems.length > 0;
  const hasInvalidItems = invalidItems.length > 0 && showInvalidSection;

  const bottomPadding = hasItems ? 'calc(54px + 16px)' : '16px';

  /* 批量模式下右侧操作按钮 */
  const batchRightContent = isBatchMode ? (
    <button
      onClick={handleBatchDelete}
      disabled={selectedItems.length === 0}
      className={`text-[13px] font-medium ${
        selectedItems.length > 0 ? 'text-[#FF4D4F]' : 'text-[#CCC]'
      }`}
    >
      删除
    </button>
  ) : cartItems.length > 0 ? (
    <button
      onClick={() => setIsBatchMode(!isBatchMode)}
      className="text-sm text-[#FF6B00] active:opacity-70"
    >
      {isBatchMode ? '完成' : '管理'}
    </button>
  ) : undefined;

  /* 批量模式下标题 */
  const navTitle = isBatchMode
    ? `已选 ${selectedItems.length} 件`
    : `购物车${validItems.length > 0 ? `(${validItems.length})` : ''}`;

  return (
    <div
      className="relative w-full h-full bg-[#F5F5F8] flex flex-col overflow-hidden"
      data-primary-page="cart"
    >
      {/* 统一顶部导航 - sticky 模式 */}
      <Navbar
        showBack={false}
        showSearch={false}
        showMessage={false}
        variant="default"
        title={navTitle}
        sticky={true}
        rightContent={batchRightContent}
      />

      {/* 批量模式提示条 */}
      {isBatchMode && (
        <div
          className="flex-shrink-0 bg-[#FFF8F0] px-4 py-2 flex items-center gap-2 border-b border-[#FFE8CC]"
        >
          <div className="w-4 h-4 flex items-center justify-center">
            <i className="ri-information-line text-[13px] text-[#FF6B00]"></i>
          </div>
          <span className="text-[12px] text-[#FF6B00]">长按进入批量选择，可多选后统一删除</span>
          <button onClick={exitBatchMode} className="ml-auto text-[12px] text-[#999]">
            取消
          </button>
        </div>
      )}

      {/* 内容滚动区域 */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto scrollbar-hide"
        style={{
          paddingBottom: bottomPadding,
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {validItems.length === 0 && !hasInvalidItems ? (
          <div className="flex flex-col items-center">
            <div className="pt-[100px] flex flex-col items-center">
              <div className="w-20 h-20 flex items-center justify-center bg-[#F0F0F5] rounded-full mb-4">
                <i className="ri-shopping-cart-2-line text-[40px] text-[#C8C8D0]"></i>
              </div>
              <p className="text-[15px] text-[#999] font-medium">购物车空空如也</p>
              <p className="text-[12px] text-[#C8C8D0] mt-1">快去挑选心仪的商品吧</p>
              <button
                onClick={() => navigate('/')}
                className="mt-5 px-8 py-2.5 bg-[#1A1A1A] text-white text-[13px] font-medium rounded-full active:opacity-90"
              >
                去逛逛
              </button>
            </div>
            <div className="w-full px-3 mt-10">
              <RecommendHeader />
              <MasonryGrid items={recommendItems} />
              <LoadingIndicator
                isLoading={isLoadingMore}
                hasMore={hasMoreRecommend}
                itemCount={recommendItems.length}
              />
            </div>
          </div>
        ) : (
          <div>
            <div className="px-3 pt-3 space-y-3">
              {/* 优惠提示 */}
              {totalSaved > 0 && selectedCount > 0 && !isBatchMode && (
                <div className="bg-[#FFF8F0] rounded-xl px-3.5 py-2.5 flex items-center gap-2">
                  <div className="w-5 h-5 flex items-center justify-center">
                    <i className="ri-coupon-3-line text-[16px] text-[#FF6B00]"></i>
                  </div>
                  <span className="text-[12px] text-[#FF6B00]">
                    已选商品共省{' '}
                    <span className="font-bold">¥{totalSaved.toFixed(0)}</span>
                  </span>
                </div>
              )}

              {/* 长按提示（有商品且非批量模式时显示一次） */}
              {hasItems && !isBatchMode && (
                <div className="flex items-center gap-1.5 px-1">
                  <div className="w-3.5 h-3.5 flex items-center justify-center">
                    <i className="ri-hand-heart-line text-[12px] text-[#C8C8D0]"></i>
                  </div>
                  <span className="text-[11px] text-[#C8C8D0]">
                    长按商品可批量选择
                  </span>
                </div>
              )}

              {/* 按店铺分组展示 */}
              {shopGroups.map((group) => (
                <div
                  key={group.shopId}
                  className="bg-white rounded-2xl overflow-hidden shadow-[0_1px_6px_rgba(0,0,0,0.04)]"
                >
                  <div className="px-3.5 pt-3 pb-1.5 flex items-center gap-2">
                    <div className="w-[18px] h-[18px] flex items-center justify-center">
                      <i className="ri-store-2-line text-[15px] text-[#1A1A1A]"></i>
                    </div>
                    <span className="text-[13px] font-semibold text-[#1A1A1A] truncate flex-1">
                      {group.shopName}
                    </span>
                    <div className="w-4 h-4 flex items-center justify-center">
                      <i className="ri-arrow-right-s-line text-[14px] text-[#C8C8D0]"></i>
                    </div>
                  </div>
                  <div className="divide-y divide-[#F5F5F8]">
                    {group.items.map((item) => (
                      <CartItemCard
                        key={item.id}
                        item={item}
                        onSelect={() => toggleSelect(item.id)}
                        onQuantityChange={(delta) => handleQuantityChange(item.id, delta)}
                        onDelete={() => removeFromCart(item.id)}
                        onNavigate={() => navigate(`/detail/${item.productId}`)}
                        onSpecClick={() => handleSpecClick(item)}
                        onLongPress={handleLongPress}
                        isBatchMode={isBatchMode}
                      />
                    ))}
                  </div>
                </div>
              ))}

              {/* 失效商品区域 */}
              {hasInvalidItems && (
                <div className="bg-white rounded-2xl overflow-hidden shadow-[0_1px_6px_rgba(0,0,0,0.04)]">
                  <div className="px-3.5 pt-3 pb-1.5 flex items-center gap-2">
                    <div className="w-[18px] h-[18px] flex items-center justify-center">
                      <i className="ri-error-warning-line text-[14px] text-[#999]"></i>
                    </div>
                    <span className="text-[13px] font-semibold text-[#999] flex-1">
                      失效商品 ({invalidItems.length})
                    </span>
                    <button
                      onClick={handleClearInvalid}
                      className="text-[12px] text-[#999] active:opacity-60 px-2 py-0.5 rounded-full bg-[#F5F5F8]"
                    >
                      清空失效
                    </button>
                  </div>
                  <div className="divide-y divide-[#F5F5F8]">
                    {invalidItems.map((item) => (
                      <CartItemCard
                        key={item.id}
                        item={item}
                        onSelect={() => {}}
                        onQuantityChange={() => {}}
                        onDelete={() => removeFromCart(item.id)}
                        onNavigate={() => navigate(`/detail/${item.productId}`)}
                        isBatchMode={false}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 猜你喜欢 */}
            <div className="w-full px-3 mt-6 mb-3">
              <RecommendHeader />
              <MasonryGrid items={recommendItems} />
              <LoadingIndicator
                isLoading={isLoadingMore}
                hasMore={hasMoreRecommend}
                itemCount={recommendItems.length}
              />
            </div>
          </div>
        )}
      </div>

      {/* 底部结算栏 */}
      {hasItems && (
        <CartBottomBar
          isAllSelected={isAllSelected}
          isEditing={isBatchMode}
          totalPrice={totalPrice}
          selectedCount={selectedCount}
          totalSaved={totalSaved}
          onSelectAll={handleSelectAll}
          onCheckout={handleCheckout}
          onBatchDelete={handleBatchDelete}
        />
      )}

      {/* 规格选择抽屉 */}
      <CartSpecDrawer
        visible={specDrawerVisible}
        productName={specDrawerItem?.productName || ''}
        productImage={specDrawerItem?.image || ''}
        price={specDrawerItem?.price || 0}
        originalPrice={specDrawerItem?.originalPrice || 0}
        currentSpecs={specDrawerItem?.specsText || ''}
        onClose={handleSpecClose}
        onConfirm={handleSpecConfirm}
      />
    </div>
  );
}

/* ---------- 子组件 ---------- */

function RecommendHeader() {
  return (
    <div className="flex items-center justify-center mb-4">
      <div className="flex-1 h-px bg-gradient-to-r from-transparent to-[#E8E8E8]"></div>
      <div className="px-4 flex items-center gap-1.5">
        <div className="w-4 h-4 flex items-center justify-center">
          <i className="ri-sparkling-line text-[14px] text-[#FF6B00]"></i>
        </div>
        <h2 className="text-[14px] font-medium text-[#666]">猜你喜欢</h2>
      </div>
      <div className="flex-1 h-px bg-gradient-to-l from-transparent to-[#E8E8E8]"></div>
    </div>
  );
}

function LoadingIndicator({
  isLoading,
  hasMore,
  itemCount,
}: {
  isLoading: boolean;
  hasMore: boolean;
  itemCount: number;
}) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="flex items-center gap-2 text-[#999] text-sm">
          <div className="w-4 h-4 border-2 border-[#999] border-t-transparent rounded-full animate-spin"></div>
          <span>加载中...</span>
        </div>
      </div>
    );
  }
  if (!hasMore && itemCount > 0) {
    return (
      <div className="flex items-center justify-center py-8">
        <span className="text-[#CCC] text-xs">— 没有更多了 —</span>
      </div>
    );
  }
  return null;
}

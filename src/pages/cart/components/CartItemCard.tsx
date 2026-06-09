
import { useState, useRef } from 'react';
import { CartItem } from '../../../contexts/CartContext';

interface CartItemCardProps {
  item: CartItem;
  onSelect: () => void;
  onQuantityChange: (delta: number) => void;
  onDelete: () => void;
  onNavigate: () => void;
  onSpecClick?: () => void;
  onLongPress?: () => void;
  isBatchMode?: boolean;
}

export default function CartItemCard({
  item,
  onSelect,
  onQuantityChange,
  onDelete,
  onNavigate,
  onSpecClick,
  onLongPress,
  isBatchMode = false,
}: CartItemCardProps) {
  const [translateX, setTranslateX] = useState(0);
  const startXRef = useRef(0);
  const startYRef = useRef(0);
  const currentXRef = useRef(0);
  const isDraggingRef = useRef(false);
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isLongPressRef = useRef(false);
  const hasMoved = useRef(false);

  const isInvalid = item.invalid === 1 || item.stock === 0;

  const handleTouchStart = (e: React.TouchEvent) => {
    startXRef.current = e.touches[0].clientX;
    startYRef.current = e.touches[0].clientY;
    currentXRef.current = translateX;
    isDraggingRef.current = true;
    isLongPressRef.current = false;
    hasMoved.current = false;

    if (!isInvalid && !isBatchMode) {
      longPressTimerRef.current = setTimeout(() => {
        if (!hasMoved.current) {
          isLongPressRef.current = true;
          onLongPress?.();
          // 触觉反馈
          if (navigator.vibrate) navigator.vibrate(50);
        }
      }, 500);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDraggingRef.current) return;
    const diffX = e.touches[0].clientX - startXRef.current;
    const diffY = e.touches[0].clientY - startYRef.current;

    if (Math.abs(diffX) > 5 || Math.abs(diffY) > 5) {
      hasMoved.current = true;
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
        longPressTimerRef.current = null;
      }
    }

    if (!isInvalid && !isBatchMode && Math.abs(diffX) > Math.abs(diffY)) {
      const newX = Math.max(-72, Math.min(0, currentXRef.current + diffX));
      setTranslateX(newX);
    }
  };

  const handleTouchEnd = () => {
    isDraggingRef.current = false;
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    if (!isInvalid && !isBatchMode) {
      if (translateX < -36) {
        setTranslateX(-72);
      } else {
        setTranslateX(0);
      }
    }
  };

  const handleDeleteClick = () => {
    setTranslateX(0);
    setTimeout(() => onDelete(), 150);
  };

  // 批量模式下点击整行切换选中
  const handleRowClick = () => {
    if (isBatchMode && !isInvalid) {
      onSelect();
    }
  };

  return (
    <div
      className="relative overflow-hidden select-none"
      style={{ WebkitUserSelect: 'none', userSelect: 'none' }}
      data-swipe-lock="true"
      onClick={handleRowClick}
    >
      {/* 删除按钮背景（非失效、非批量模式才显示） */}
      {!isInvalid && !isBatchMode && (
        <div className="absolute right-0 top-0 bottom-0 w-[72px] flex items-center justify-center bg-[#FF4D4F] z-0">
          <button
            onClick={handleDeleteClick}
            className="w-full h-full flex flex-col items-center justify-center gap-0.5"
          >
            <div className="w-5 h-5 flex items-center justify-center">
              <i className="ri-delete-bin-6-line text-[18px] text-white"></i>
            </div>
            <span className="text-[10px] text-white font-medium">删除</span>
          </button>
        </div>
      )}

      {/* 可滑动内容区 */}
      <div
        className={`relative z-10 transition-transform ${isInvalid ? 'bg-[#FAFAFA]' : 'bg-white'}`}
        style={{
          transform: `translateX(${translateX}px)`,
          transitionDuration: isDraggingRef.current ? '0ms' : '250ms',
          transitionTimingFunction: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className={`px-3.5 py-3 flex items-start gap-2.5 ${isInvalid ? 'opacity-50' : ''}`}>
          {/* 选择按钮 */}
          {!isInvalid && (
            <button
              className="flex-shrink-0 mt-[30px]"
              onClick={(e) => {
                e.stopPropagation();
                onSelect();
              }}
            >
              <div
                className={`w-[20px] h-[20px] rounded-full border-[1.5px] flex items-center justify-center transition-all duration-200 ${
                  item.selected === 1 ? 'bg-[#FF4D4F] border-[#FF4D4F]' : 'bg-white border-[#D8D8D8]'
                }`}
              >
                {item.selected === 1 && <i className="ri-check-line text-white text-[12px]"></i>}
              </div>
            </button>
          )}

          {/* 失效商品占位（对齐用） */}
          {isInvalid && <div className="w-[20px] flex-shrink-0 mt-[30px]" />}

          {/* 商品图片 */}
          <div
            className="w-[88px] h-[88px] flex-shrink-0 rounded-xl overflow-hidden bg-[#F0F0F0] relative active:opacity-80"
            onClick={(e) => {
              e.stopPropagation();
              onNavigate();
            }}
          >
            <img
              src={item.image}
              alt={item.productName}
              className={`w-full h-full object-cover ${isInvalid ? 'grayscale' : ''}`}
            />
            {isInvalid && (
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                <span className="text-white text-[10px] font-medium bg-black/50 px-2 py-0.5 rounded-full">
                {item.stock === 0 ? '已售罄' : '已下架'}
                </span>
              </div>
            )}
          </div>

          {/* 商品信息 */}
          <div className="flex-1 min-w-0 flex flex-col justify-between h-[88px]">
            <div>
              <h3
                className={`text-[13px] leading-[18px] line-clamp-2 font-medium ${
                  isInvalid ? 'text-[#999]' : 'text-[#1A1A1A]'
                }`}
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigate();
                }}
              >
                {item.productName}
              </h3>
              {item.specsText && (
                <button
                  className={`mt-1.5 inline-flex items-center gap-1 px-2 py-[3px] rounded-md transition-colors ${
                    isInvalid ? 'bg-[#F0F0F0] cursor-default' : 'bg-[#F5F5F8] active:bg-[#EBEBF0]'
                  }`}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!isInvalid) onSpecClick?.();
                  }}
                  disabled={isInvalid}
                >
                  <span className="text-[10px] text-[#888] leading-none">{item.specsText}</span>
                  {!isInvalid && (
                    <div className="w-3 h-3 flex items-center justify-center">
                      <i className="ri-arrow-down-s-line text-[10px] text-[#BBB]"></i>
                    </div>
                  )}
                </button>
              )}
            </div>

            <div className="flex items-end justify-between">
              <div className="flex items-baseline">
                <span className={`text-[11px] font-semibold ${isInvalid ? 'text-[#BBB]' : 'text-[#FF4D4F]'}`}>
                  ¥
                </span>
                <span
                  className={`text-[18px] font-bold leading-none tracking-tight ${
                    isInvalid ? 'text-[#BBB]' : 'text-[#FF4D4F]'
                  }`}
                >
                  {item.price}
                </span>
                {(item.originalPrice || 0) > item.price && (
                  <span className="text-[10px] text-[#C8C8D0] line-through ml-1.5">
                    ¥{item.originalPrice}
                  </span>
                )}
              </div>

              {/* 失效商品：删除按钮；正常商品：数量选择器 */}
              {isInvalid ? (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete();
                  }}
                  className="flex items-center gap-1 px-3 h-[26px] bg-[#F0F0F0] rounded-full active:opacity-70"
                >
                  <i className="ri-delete-bin-6-line text-[11px] text-[#999]"></i>
                  <span className="text-[11px] text-[#999]">删除</span>
                </button>
              ) : (
                <div className="flex items-center h-[26px] bg-[#F5F5F8] rounded-full">
                  <button
                    className="w-[26px] h-[26px] flex items-center justify-center active:opacity-50 rounded-full"
                    onClick={(e) => {
                      e.stopPropagation();
                      onQuantityChange(-1);
                    }}
                    disabled={item.quantity <= 1}
                  >
                    <i
                      className={`ri-subtract-line text-[12px] ${
                        item.quantity <= 1 ? 'text-[#D8D8D8]' : 'text-[#666]'
                      }`}
                    ></i>
                  </button>
                  <span className="w-[28px] text-center text-[12px] font-semibold text-[#1A1A1A]">
                    {item.quantity}
                  </span>
                  <button
                    className="w-[26px] h-[26px] flex items-center justify-center active:opacity-50 rounded-full"
                    onClick={(e) => {
                      e.stopPropagation();
                      onQuantityChange(1);
                    }}
                    disabled={item.quantity >= item.stock}
                  >
                    <i
                      className={`ri-add-line text-[12px] ${
                        item.quantity >= item.stock ? 'text-[#D8D8D8]' : 'text-[#666]'
                      }`}
                    ></i>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

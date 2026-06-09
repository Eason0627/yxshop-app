
import { useNavigate } from 'react-router-dom';
import { useState, useRef, useCallback } from 'react';
import type { WaterfallItem } from '../../../types/waterfall';
import ShareSheet from './ShareSheet';

interface WaterfallCardProps {
  item: WaterfallItem;
}

const AD_ACTIVITY_MAP: Record<string, string> = {
  '限时活动': 'act1',
  '新品首发': 'act2',
};

export default function WaterfallCard({ item }: WaterfallCardProps) {
  const navigate = useNavigate();
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(item.likes || 0);
  const [shareVisible, setShareVisible] = useState(false);
  const [pressing, setPressing] = useState(false);

  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const didLongPress = useRef(false);
  const touchStartPoint = useRef<{ x: number; y: number } | null>(null);
  const MOVE_TOLERANCE = 12;

  const handlePressStart = useCallback(
    (e: React.TouchEvent | React.MouseEvent) => {
      didLongPress.current = false;
      setPressing(true);
      if ('touches' in e && e.touches.length > 0) {
        touchStartPoint.current = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
        };
      } else if ('clientX' in e) {
        touchStartPoint.current = {
          x: e.clientX,
          y: e.clientY,
        };
      }
      pressTimer.current = setTimeout(() => {
        didLongPress.current = true;
        setPressing(false);
        setShareVisible(true);
      }, 500);
    },
    []
  );

  const handlePressEnd = useCallback(() => {
    if (pressTimer.current) {
      clearTimeout(pressTimer.current);
      pressTimer.current = null;
    }
    setPressing(false);
    touchStartPoint.current = null;
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!pressTimer.current || !touchStartPoint.current || e.touches.length === 0) {
      return;
    }
    const dx = e.touches[0].clientX - touchStartPoint.current.x;
    const dy = e.touches[0].clientY - touchStartPoint.current.y;
    if (Math.abs(dx) > MOVE_TOLERANCE || Math.abs(dy) > MOVE_TOLERANCE) {
      handlePressEnd();
    }
  }, [handlePressEnd]);

  const handleClick = () => {
    if (didLongPress.current) return;
    switch (item.type) {
      case 'ad': {
        const activityId = (item.tag && AD_ACTIVITY_MAP[item.tag]) || 'act1';
        navigate(`/activity/${activityId}`);
        break;
      }
      case 'activityCard':
        if (item.activityId) navigate(`/activity/${item.activityId}`);
        else navigate(`/activity`);
        break;
      case 'brandPick':
        if (item.shopId) navigate(`/shop/${item.shopId}`);
        else navigate(`/detail/${item.id}`);
        break;
      case 'editorPick':
        // editorPick id is prefixed with ep_, strip it for detail navigation
        navigate(`/detail/${item.id.startsWith('ep_') ? item.id.substring(3) : item.id}`);
        break;
      case 'podium':
      case 'product':
      case 'hotSale':
      case 'guessLike':
        // rec_ prefix is added in home/page.tsx for dedup; strip it before routing
        navigate(`/detail/${item.id.startsWith('rec_') ? item.id.substring(4) : item.id}`);
        break;
      default:
        navigate(`/detail/${item.id.startsWith('rec_') ? item.id.substring(4) : item.id}`);
    }
  };

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    setLiked(!liked);
    setLikeCount((prev) => (liked ? prev - 1 : prev + 1));
  };

  const handleHotTagClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate('/rank');
  };

  const pressStyle: React.CSSProperties = {
    transform: pressing ? 'scale(0.96)' : 'scale(1)',
    transition: 'transform 0.15s ease',
  };

  const commonEvents = {
    onTouchStart: handlePressStart,
    onTouchMove: handleTouchMove,
    onTouchEnd: handlePressEnd,
    onTouchCancel: handlePressEnd,
    onMouseDown: handlePressStart,
    onMouseUp: handlePressEnd,
    onMouseLeave: handlePressEnd,
    onClick: handleClick,
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  };

  // 广告卡片
  if (item.type === 'ad') {
    return (
      <>
        <div
          {...commonEvents}
          style={pressStyle}
          className="bg-white rounded-xl overflow-hidden shadow-card break-inside-avoid mb-3 cursor-pointer select-none"
        >
          <div className="relative w-full overflow-hidden">
            <img
              src={item.image}
              alt={item.name}
              className="w-full object-cover object-top select-none pointer-events-none"
              draggable={false}
              style={{ aspectRatio: `1 / ${item.imageRatio}` }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
            {item.tag && (
              <div
                className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-medium"
                style={{ color: item.tagColor, backgroundColor: item.tagBg }}
              >
                {item.tag}
              </div>
            )}
            <div className="absolute bottom-3 left-3 right-3">
              <p className="text-white font-semibold text-sm leading-tight">{item.name}</p>
              {item.subtitle && (
                <p className="text-white/80 text-[10px] mt-1">{item.subtitle}</p>
              )}
            </div>
          </div>
          <div className="px-3 py-2.5 flex items-center justify-between">
            <span className="text-[10px] text-[#FF4D4F] font-medium">点击查看活动详情</span>
            <i className="ri-arrow-right-s-line text-[#999] text-sm"></i>
          </div>
        </div>
        <ShareSheet visible={shareVisible} onClose={() => setShareVisible(false)} />
      </>
    );
  }

  // 品牌店铺卡片
  if (item.type === 'brandPick' && item.shopName) {
    return (
      <>
        <div
          {...commonEvents}
          style={pressStyle}
          className="bg-white rounded-xl overflow-hidden shadow-card break-inside-avoid mb-3 cursor-pointer select-none"
          data-product-shop
        >
          <div className="relative w-full overflow-hidden">
            <img
              src={item.image}
              alt={item.name}
              className="w-full object-cover object-top select-none pointer-events-none"
              draggable={false}
              style={{ aspectRatio: `1 / ${item.imageRatio}` }}
            />
            {item.tag && (
              <div
                className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-medium"
                style={{ color: item.tagColor, backgroundColor: item.tagBg }}
              >
                {item.tag}
              </div>
            )}
          </div>
          <div className="p-2.5">
            <p className="text-xs text-[#333] line-clamp-2 leading-[1.4] min-h-[2.1em]">
              {item.name}
            </p>
            <div className="flex items-baseline gap-1 mt-1.5">
              <span className="text-[#FF4D4F] font-semibold text-[15px]">¥{item.price}</span>
              {item.originalPrice && (
                <span className="text-[#BBB] text-[10px] line-through">¥{item.originalPrice}</span>
              )}
            </div>
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#F5F5F5]">
              <div className="flex items-center gap-1.5">
                <img
                  src={item.shopAvatar}
                  alt={item.shopName}
                  className="w-4 h-4 rounded-full object-cover pointer-events-none select-none"
                  draggable={false}
                />
                <span className="text-[10px] text-[#999] truncate max-w-[80px]">{item.shopName}</span>
              </div>
              <button onClick={handleLike} className="flex items-center gap-0.5 active:opacity-70">
                <i
                  className={`${
                    liked ? 'ri-heart-3-fill text-[#FF4D4F]' : 'ri-heart-3-line text-[#CCC]'
                  } text-sm`}
                ></i>
                <span className="text-[10px] text-[#999]">
                  {likeCount > 0 ? likeCount : ''}
                </span>
              </button>
            </div>
          </div>
        </div>
        <ShareSheet visible={shareVisible} onClose={() => setShareVisible(false)} />
      </>
    );
  }

  // 热销商品卡片
  if (item.type === 'hotSale') {
    return (
      <>
        <div
          {...commonEvents}
          style={pressStyle}
          className="bg-white rounded-xl overflow-hidden shadow-card break-inside-avoid mb-3 cursor-pointer select-none"
          data-product-shop
        >
          <div className="relative w-full overflow-hidden">
            <img
              src={item.image}
              alt={item.name}
              className="w-full object-cover object-top select-none pointer-events-none"
              draggable={false}
              style={{ aspectRatio: `1 / ${item.imageRatio}` }}
            />
            {item.rank && item.rank <= 3 && (
              <div
                className={`absolute top-2 right-2 w-5 h-5 flex items-center justify-center rounded text-[10px] font-bold text-white ${
                  item.rank === 1
                    ? 'bg-[#FF4D4F]'
                    : item.rank === 2
                    ? 'bg-[#FF7A45]'
                    : 'bg-[#FFA940]'
                }`}
              >
                {item.rank}
              </div>
            )}
          </div>
          <div className="p-2.5">
            <p className="text-xs text-[#333] line-clamp-2 leading-[1.4] min-h-[2.1em]">
              {item.name}
            </p>
            <div className="flex items-baseline gap-1 mt-1.5">
              <span className="text-[#FF4D4F] font-semibold text-[15px]">¥{item.price}</span>
              {item.originalPrice && (
                <span className="text-[#BBB] text-[10px] line-through">¥{item.originalPrice}</span>
              )}
            </div>
            {item.tag && (
              <button
                onClick={handleHotTagClick}
                className="flex items-center gap-0.5 mt-1 active:opacity-70"
              >
                <i className="ri-fire-fill text-[10px]" style={{ color: '#D4A017' }}></i>
                <span
                  className="text-[10px] font-semibold"
                  style={{
                    background: 'linear-gradient(90deg, #D4A017 0%, #F5C842 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  {item.tag}
                </span>
              </button>
            )}
            <div className="flex items-center justify-between mt-1.5">
              {item.sales ? (
                <span className="text-[10px] text-[#999]">
                  {item.sales > 9999
                    ? `${(item.sales / 10000).toFixed(1)}万`
                    : item.sales}
                  人付款
                </span>
              ) : (
                <span></span>
              )}
              <button onClick={handleLike} className="flex items-center gap-0.5 active:opacity-70">
                <i
                  className={`${
                    liked ? 'ri-heart-3-fill text-[#FF4D4F]' : 'ri-heart-3-line text-[#CCC]'
                  } text-sm`}
                ></i>
                <span className="text-[10px] text-[#999]">
                  {likeCount > 0 ? likeCount : ''}
                </span>
              </button>
            </div>
          </div>
        </div>
        <ShareSheet visible={shareVisible} onClose={() => setShareVisible(false)} />
      </>
    );
  }

  // 通用商品卡片
  return (
    <>
      <div
        {...commonEvents}
        style={pressStyle}
        className="bg-white rounded-xl overflow-hidden shadow-card break-inside-avoid mb-3 cursor-pointer select-none"
        data-product-shop
      >
        <div className="relative w-full overflow-hidden">
          <img
            src={item.image}
            alt={item.name}
            className="w-full object-cover object-top select-none pointer-events-none"
            draggable={false}
            style={{ aspectRatio: `1 / ${item.imageRatio}` }}
          />
          {item.tag && (
            <div
              className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-medium"
              style={{ color: item.tagColor, backgroundColor: item.tagBg }}
            >
              {item.tag}
            </div>
          )}
        </div>
        <div className="p-2.5">
          <p className="text-xs text-[#333] line-clamp-2 leading-[1.4] min-h-[2.1em]">
            {item.name}
          </p>
          {item.price > 0 && (
            <div className="flex items-baseline gap-1 mt-1.5">
              <span className="text-[#FF4D4F] font-semibold text-[15px]">¥{item.price}</span>
              {item.originalPrice && (
                <span className="text-[#BBB] text-[10px] line-through">¥{item.originalPrice}</span>
              )}
            </div>
          )}
          <div className="flex items-center justify-between mt-1.5">
            {item.sales ? (
              <span className="text-[10px] text-[#999]">
                {item.sales > 9999
                  ? `${(item.sales / 10000).toFixed(1)}万`
                  : item.sales}
                人付款
              </span>
            ) : (
              <span></span>
            )}
            <button onClick={handleLike} className="flex items-center gap-0.5 active:opacity-70">
              <i
                className={`${
                  liked ? 'ri-heart-3-fill text-[#FF4D4F]' : 'ri-heart-3-line text-[#CCC]'
                } text-sm`}
              ></i>
              <span className="text-[10px] text-[#999]">
                {likeCount > 0 ? likeCount : ''}
              </span>
            </button>
          </div>
        </div>
      </div>
      <ShareSheet visible={shareVisible} onClose={() => setShareVisible(false)} />
    </>
  );
}

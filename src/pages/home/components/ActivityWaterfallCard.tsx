
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import type { WaterfallItem } from '../../../types/waterfall';

interface ActivityWaterfallCardProps {
  item: WaterfallItem;
}

function useCountdown(endTime?: number) {
  const [timeLeft, setTimeLeft] = useState('');
  useEffect(() => {
    if (!endTime) return;
    const calc = () => {
      const diff = endTime - Date.now();
      if (diff <= 0) { setTimeLeft('已结束'); return; }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`);
    };
    calc();
    const timer = setInterval(calc, 1000);
    return () => clearInterval(timer);
  }, [endTime]);
  return timeLeft;
}

export default function ActivityWaterfallCard({ item }: ActivityWaterfallCardProps) {
  const navigate = useNavigate();
  const timeLeft = useCountdown(item.activityEndTime);

  return (
    <button
      onClick={() => navigate(`/activity/${item.activityId}`)}
      className="w-full mb-3 rounded-xl overflow-hidden shadow-sm active:scale-[0.98] transition-transform block text-left"
    >
      {/* 活动图片 */}
      <div className="relative w-full" style={{ aspectRatio: '3/4' }}>
        <img
          src={item.image}
          alt={item.activityTitle}
          className="w-full h-full object-cover object-top"
          onError={(e) => {
            const t = e.target as HTMLImageElement;
            t.style.background = 'linear-gradient(135deg,#FF6B00,#FF9F1A)';
            t.src = '';
          }}
        />
        {/* 渐变遮罩 */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

        {/* 活动标签 */}
        {item.activityTag && (
          <div className="absolute top-2 left-2 bg-[#FF4D4F] text-white text-[9px] font-semibold px-2 py-0.5 rounded-full">
            {item.activityTag}
          </div>
        )}

        {/* 折扣角标 */}
        {item.activityDiscount && (
          <div className="absolute top-2 right-2 bg-[#FFD700] text-[#7A4F00] text-[9px] font-black px-2 py-0.5 rounded-full">
            {item.activityDiscount}
          </div>
        )}

        {/* 底部信息 */}
        <div className="absolute bottom-0 left-0 right-0 px-2.5 py-2.5">
          <p className="text-white font-bold text-xs leading-tight mb-0.5 line-clamp-1">
            {item.activityTitle}
          </p>
          <p className="text-white/80 text-[10px] line-clamp-1 mb-1.5">{item.activitySubtitle}</p>

          {/* 倒计时 */}
          {timeLeft && (
            <div className="flex items-center gap-1">
              <span className="text-white/70 text-[9px]">距结束</span>
              <div className="bg-black/50 backdrop-blur-sm rounded px-1.5 py-0.5">
                <span className="text-[#FFD700] font-mono font-bold text-[10px] tracking-wider">
                  {timeLeft}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 底部操作栏 */}
      <div className="bg-white flex items-center justify-between px-2.5 py-2">
        <div className="flex items-center gap-1">
          <i className="ri-flashlight-fill text-[#FF4D4F] text-xs"></i>
          <span className="text-[10px] text-[#333] font-medium">查看详情</span>
        </div>
        <div className="flex items-center gap-0.5 bg-[#FF4D4F] rounded-full px-2 py-0.5">
          <span className="text-white text-[10px] font-semibold">立即参与</span>
          <i className="ri-arrow-right-s-line text-white text-xs"></i>
        </div>
      </div>
    </button>
  );
}

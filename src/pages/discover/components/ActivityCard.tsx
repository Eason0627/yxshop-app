import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

interface ActivityCardProps {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  endTime: number;
  tag: string;
  hotPercent: number;
  participants: number;
}

export default function ActivityCard({ 
  id, 
  title, 
  subtitle, 
  image, 
  endTime, 
  tag,
  hotPercent,
  participants 
}: ActivityCardProps) {
  const navigate = useNavigate();
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [isEnded, setIsEnded] = useState(false);

  useEffect(() => {
    const updateCountdown = () => {
      const now = Date.now();
      const diff = endTime - now;

      if (diff <= 0) {
        setIsEnded(true);
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds });
    };

    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);

    return () => clearInterval(timer);
  }, [endTime]);

  const formatNumber = (num: number) => String(num).padStart(2, '0');

  const formatParticipants = (num: number) => {
    if (num >= 10000) {
      return `${(num / 10000).toFixed(1)}万`;
    }
    return num.toString();
  };

  return (
    <div
      onClick={() => navigate(`/activity/${id}`)}
      className="bg-white rounded-xl overflow-hidden shadow-sm active:scale-[0.98] transition-transform"
    >
      <div className="relative w-full aspect-[16/9]">
        <img src={image} alt={title} className="w-full h-full object-cover" />
        <div className="absolute top-3 left-3 bg-[#FF4D4F] text-white text-xs px-2 py-1 rounded">
          {tag}
        </div>
      </div>
      <div className="p-4">
        <h3 className="text-base font-semibold text-[#333333] mb-1">{title}</h3>
        <p className="text-sm text-[#666666] mb-3">{subtitle}</p>
        
        {/* 倒计时区域 */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1">
            <span className="text-xs text-[#666666]">距结束</span>
            {isEnded ? (
              <span className="text-xs text-[#999999]">已结束</span>
            ) : (
              <div className="flex items-center gap-1">
                <div className="bg-[#333333] rounded px-1.5 py-0.5 min-w-[24px] flex items-center justify-center">
                  <span className="text-white text-xs font-semibold">{formatNumber(timeLeft.days)}</span>
                </div>
                <span className="text-[#333333] text-xs font-semibold">:</span>
                <div className="bg-[#333333] rounded px-1.5 py-0.5 min-w-[24px] flex items-center justify-center">
                  <span className="text-white text-xs font-semibold">{formatNumber(timeLeft.hours)}</span>
                </div>
                <span className="text-[#333333] text-xs font-semibold">:</span>
                <div className="bg-[#333333] rounded px-1.5 py-0.5 min-w-[24px] flex items-center justify-center">
                  <span className="text-white text-xs font-semibold">{formatNumber(timeLeft.minutes)}</span>
                </div>
                <span className="text-[#333333] text-xs font-semibold">:</span>
                <div className="bg-[#333333] rounded px-1.5 py-0.5 min-w-[24px] flex items-center justify-center">
                  <span className="text-white text-xs font-semibold">{formatNumber(timeLeft.seconds)}</span>
                </div>
              </div>
            )}
          </div>
          <button className="bg-[#165DFF] text-white text-xs px-4 py-1.5 rounded-full active:bg-[#0040C0] transition-colors">
            立即参与
          </button>
        </div>

        {/* 热度进度条 */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#FF4D4F] font-medium">已抢{hotPercent}%</span>
            <span className="text-xs text-[#999999]">{formatParticipants(participants)}人已参与</span>
          </div>
          <div className="relative w-full h-1.5 bg-[#F5F5F5] rounded-full overflow-hidden">
            <div 
              className="absolute left-0 top-0 h-full rounded-full transition-all duration-500 ease-out"
              style={{
                width: `${hotPercent}%`,
                background: 'linear-gradient(90deg, #FF4D4F 0%, #FF7A45 100%)'
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

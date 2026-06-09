
import { useState, useEffect } from 'react';
import type { ID } from '../../../types/backend';

interface BannerItem {
  id: ID;
  image: string;
  title: string;
}

interface BannerProps {
  banners: BannerItem[];
}

export default function Banner({ banners }: BannerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (banners.length === 0) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 3000);

    return () => clearInterval(timer);
  }, [banners.length]);

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    (e.currentTarget as HTMLElement).dataset.startX = touch.clientX.toString();
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (banners.length === 0) return;
    const touch = e.changedTouches[0];
    const startX = parseFloat((e.currentTarget as HTMLElement).dataset.startX || '0');
    const diff = touch.clientX - startX;

    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
      } else {
        setCurrentIndex((prev) => (prev + 1) % banners.length);
      }
    }
  };

  return (
    <div className="relative w-full px-3 pt-2">
      <div
        className="relative w-full overflow-hidden rounded-2xl shadow-lg"
        data-swipe-lock="true"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="flex transition-transform duration-300 ease-out"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {banners.map((banner) => (
            <div key={banner.id} className="w-full flex-shrink-0">
              <div className="w-full aspect-[2/1]">
                <img
                  src={banner.image}
                  alt={banner.title}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 bg-black/20 backdrop-blur-sm px-2 py-1 rounded-full">
        {banners.map((_, index) => (
          <div
            key={index}
            className={`h-1 rounded-full transition-all duration-300 ${
              index === currentIndex 
                ? 'w-5 bg-white' 
                : 'w-1 bg-white/50'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

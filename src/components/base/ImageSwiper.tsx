
import { useState } from 'react';

interface ImageSwiperProps {
  images: string[];
  alt?: string;
  aspectRatio?: string;
}

export default function ImageSwiper({ images, alt = '', aspectRatio = 'aspect-square' }: ImageSwiperProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    (e.currentTarget as HTMLElement).dataset.startX = touch.clientX.toString();
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const touch = e.changedTouches[0];
    const startX = parseFloat((e.currentTarget as HTMLElement).dataset.startX || '0');
    const diff = touch.clientX - startX;

    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
      } else {
        setCurrentIndex((prev) => (prev + 1) % images.length);
      }
    }
  };

  if (images.length === 0) return null;

  return (
    <div className="relative w-full bg-white">
      <div
        className="relative w-full overflow-hidden"
        data-swipe-lock="true"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="flex transition-transform duration-300 ease-out"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {images.map((img, idx) => (
            <div key={idx} className="w-full flex-shrink-0">
              <div className={`w-full ${aspectRatio}`}>
                <img src={img} alt={`${alt} ${idx + 1}`} className="w-full h-full object-cover" />
              </div>
            </div>
          ))}
        </div>
      </div>
      {images.length > 1 && (
        <div className="absolute bottom-3 right-3 px-2 py-0.5 bg-black/40 rounded-full">
          <span className="text-[10px] text-white">{currentIndex + 1}/{images.length}</span>
        </div>
      )}
    </div>
  );
}

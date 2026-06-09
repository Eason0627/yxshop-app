
interface StarRatingProps {
  rating: number;
  maxRating?: number;
  size?: 'small' | 'medium';
  showText?: boolean;
  className?: string;
}

export default function StarRating({ rating, maxRating = 5, size = 'small', showText = false, className = '' }: StarRatingProps) {
  const iconSize = size === 'small' ? 'text-xs' : 'text-sm';
  const wrapSize = size === 'small' ? 'w-3 h-3' : 'w-4 h-4';

  return (
    <div className={`flex items-center gap-0.5 ${className}`}>
      {[...Array(maxRating)].map((_, i) => (
        <div key={i} className={`${wrapSize} flex items-center justify-center`}>
          <i
            className={`${
              i < Math.floor(rating)
                ? 'ri-star-fill text-yellow-400'
                : i < rating
                ? 'ri-star-half-fill text-yellow-400'
                : 'ri-star-line text-[#E0E0E0]'
            } ${iconSize}`}
          ></i>
        </div>
      ))}
      {showText && (
        <span className="text-[11px] text-[#999] ml-1">{rating.toFixed(1)}</span>
      )}
    </div>
  );
}

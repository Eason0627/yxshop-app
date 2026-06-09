
interface PriceTagProps {
  price: number;
  originalPrice?: number;
  size?: 'small' | 'medium' | 'large';
  className?: string;
}

export default function PriceTag({ price, originalPrice, size = 'medium', className = '' }: PriceTagProps) {
  const sizeStyles = {
    small: { symbol: 'text-[10px]', price: 'text-[13px]', original: 'text-[10px]' },
    medium: { symbol: 'text-xs', price: 'text-lg', original: 'text-xs' },
    large: { symbol: 'text-sm', price: 'text-2xl', original: 'text-sm' },
  };

  const s = sizeStyles[size];

  return (
    <div className={`flex items-baseline gap-1 ${className}`}>
      <span className={`${s.symbol} text-[#FF4D4F] font-normal`}>¥</span>
      <span className={`${s.price} text-[#FF4D4F] font-bold`}>{price}</span>
      {originalPrice && originalPrice > price && (
        <span className={`${s.original} text-[#999] line-through ml-0.5`}>¥{originalPrice}</span>
      )}
    </div>
  );
}


interface ProductBadgeProps {
  text: string;
  color?: string;
  bgColor?: string;
  className?: string;
}

export default function ProductBadge({ text, color = '#165DFF', bgColor = '#E8F0FF', className = '' }: ProductBadgeProps) {
  return (
    <span
      className={`inline-block px-1.5 py-0.5 text-[10px] rounded font-medium whitespace-nowrap ${className}`}
      style={{ color, backgroundColor: bgColor }}
    >
      {text}
    </span>
  );
}

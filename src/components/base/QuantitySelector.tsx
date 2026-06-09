
interface QuantitySelectorProps {
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
  size?: 'small' | 'medium';
}

export default function QuantitySelector({ value, min = 1, max = 999, onChange, size = 'medium' }: QuantitySelectorProps) {
  const btnSize = size === 'small' ? 'w-6 h-6' : 'w-8 h-8';
  const textSize = size === 'small' ? 'text-xs min-w-[28px]' : 'text-sm min-w-[40px]';
  const iconSize = size === 'small' ? 'text-xs' : 'text-sm';

  const decrease = () => {
    if (value > min) onChange(value - 1);
  };

  const increase = () => {
    if (value < max) onChange(value + 1);
  };

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={decrease}
        disabled={value <= min}
        className={`${btnSize} flex items-center justify-center border border-[#E0E0E0] rounded-full active:bg-[#F5F5F5] disabled:opacity-30 disabled:active:bg-transparent transition-colors`}
      >
        <i className={`ri-subtract-line text-[#666] ${iconSize}`}></i>
      </button>
      <span className={`${textSize} text-[#333] text-center font-medium`}>{value}</span>
      <button
        onClick={increase}
        disabled={value >= max}
        className={`${btnSize} flex items-center justify-center border border-[#E0E0E0] rounded-full active:bg-[#F5F5F5] disabled:opacity-30 disabled:active:bg-transparent transition-colors`}
      >
        <i className={`ri-add-line text-[#666] ${iconSize}`}></i>
      </button>
    </div>
  );
}

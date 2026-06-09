interface SectionHeaderProps {
  title: string;
  icon?: string;
  showMore?: boolean;
  onMoreClick?: () => void;
}

export default function SectionHeader({ title, icon, showMore = false, onMoreClick }: SectionHeaderProps) {
  return (
    <div className="flex items-center justify-between px-4 py-3">
      <div className="flex items-center gap-2">
        {icon && <i className={`${icon} text-[#165DFF] text-lg`}></i>}
        <h2 className="text-[#333333] font-semibold text-base">{title}</h2>
      </div>
      {showMore && (
        <button 
          onClick={onMoreClick}
          className="text-[#666666] text-xs flex items-center gap-1 active:opacity-70"
        >
          <span>更多</span>
          <i className="ri-arrow-right-s-line text-sm"></i>
        </button>
      )}
    </div>
  );
}

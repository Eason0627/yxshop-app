interface CartBottomBarProps {
  isAllSelected: boolean;
  isEditing: boolean;
  totalPrice: number;
  selectedCount: number;
  totalSaved: number;
  onSelectAll: () => void;
  onCheckout: () => void;
  onBatchDelete: () => void;
}

export default function CartBottomBar({
  isAllSelected,
  isEditing,
  totalPrice,
  selectedCount,
  totalSaved,
  onSelectAll,
  onCheckout,
  onBatchDelete,
}: CartBottomBarProps) {
  return (
    <div
      className="absolute left-0 right-0 bottom-0 z-40 w-full bg-white"
      style={{
        boxShadow: '0 -2px 12px rgba(0,0,0,0.06)',
      }}
    >
      <div className="flex items-center px-4 h-[54px]">
        {/* 全选按钮 */}
        <button
          onClick={onSelectAll}
          className="flex items-center gap-2 mr-3 active:opacity-70"
        >
          <div
            className="w-[18px] h-[18px] rounded-full flex items-center justify-center transition-all"
            style={{
              border: isAllSelected ? 'none' : '2px solid #D1D5DB',
              background: isAllSelected ? '#FF6B00' : 'transparent',
            }}
          >
            {isAllSelected && (
              <i className="ri-check-line text-white" style={{ fontSize: '11px' }}></i>
            )}
          </div>
          <span className="text-[13px] text-[#333] font-medium">全选</span>
        </button>

        {/* 价格信息 */}
        {!isEditing && (
          <div className="flex-1 flex flex-col items-start min-w-0">
            <div className="flex items-baseline gap-1">
              <span className="text-[11px] text-[#666]">合计:</span>
              <span className="text-[#FF4D4F] font-bold text-[20px] leading-none">
                ¥{totalPrice.toFixed(2)}
              </span>
            </div>
            {totalSaved > 0 && (
              <span className="text-[10px] text-[#999] mt-0.5">
                已省 ¥{totalSaved.toFixed(0)}
              </span>
            )}
          </div>
        )}

        {/* 结算/删除按钮 */}
        {isEditing ? (
          <button
            onClick={onBatchDelete}
            disabled={selectedCount === 0}
            className="h-[40px] rounded-full text-white text-[14px] font-semibold px-8 active:opacity-90 transition-opacity ml-auto"
            style={{
              background: selectedCount > 0 ? '#FF4D4F' : '#E8E8E8',
              color: selectedCount > 0 ? '#fff' : '#BBB',
            }}
          >
            删除
          </button>
        ) : (
          <button
            onClick={onCheckout}
            disabled={selectedCount === 0}
            className="h-[40px] rounded-full text-white text-[14px] font-semibold px-6 active:opacity-90 transition-opacity ml-auto"
            style={{
              background:
                selectedCount > 0
                  ? 'linear-gradient(135deg, #FF8C2A 0%, #FF4D4F 100%)'
                  : '#E8E8E8',
              color: selectedCount > 0 ? '#fff' : '#BBB',
            }}
          >
            结算{selectedCount > 0 ? `(${selectedCount})` : ''}
          </button>
        )}
      </div>
    </div>
  );
}

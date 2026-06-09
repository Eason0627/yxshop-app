import PriceTag from '../../../../components/base/PriceTag';
import QuantitySelector from '../../../../components/base/QuantitySelector';

interface SpecDrawerProps {
  visible: boolean;
  productImage: string;
  productName: string;
  price: number;
  originalPrice: number;
  selectedSpec: string;
  quantity: number;
  specs: string[];
  actionType: 'cart' | 'buy';
  onClose: () => void;
  onSpecChange: (spec: string) => void;
  onQuantityChange: (qty: number) => void;
  onConfirm: () => void;
}

export default function SpecDrawer({
  visible,
  productImage,
  productName,
  price,
  originalPrice,
  selectedSpec,
  quantity,
  specs,
  actionType,
  onClose,
  onSpecChange,
  onQuantityChange,
  onConfirm,
}: SpecDrawerProps) {
  if (!visible) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-50" onClick={onClose}></div>
      <div
        className="fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl z-50 animate-slide-up"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="p-4">
          {/* 商品信息 */}
          <div className="flex gap-3 mb-4 pb-4 border-b border-[#F0F0F0]">
            <img src={productImage} alt="" className="w-20 h-20 rounded-lg object-cover" />
            <div className="flex-1">
              <p className="text-sm text-[#333] font-medium line-clamp-1 mb-1">{productName}</p>
              <PriceTag price={price} size="medium" />
              {originalPrice > price && (
                <p className="text-[10px] text-[#BBB] line-through mt-0.5">¥{originalPrice}</p>
              )}
              <p className="text-xs text-[#999] mt-1">已选：{selectedSpec} x{quantity}</p>
            </div>
            <button onClick={onClose} className="w-6 h-6 flex items-center justify-center self-start">
              <i className="ri-close-line text-xl text-[#999]"></i>
            </button>
          </div>

          {/* 规格选择 */}
          <div className="mb-4">
            <p className="text-sm text-[#333] font-medium mb-2">选择规格</p>
            <div className="flex flex-wrap gap-2">
              {specs.map((spec) => (
                <button
                  key={spec}
                  onClick={() => onSpecChange(spec)}
                  className={`px-4 py-2 text-xs rounded-lg border transition-colors ${
                    selectedSpec === spec
                      ? 'border-[#FF6B00] bg-[#FFF7F0] text-[#FF6B00]'
                      : 'border-[#E0E0E0] bg-white text-[#666]'
                  }`}
                >
                  {spec}
                </button>
              ))}
            </div>
          </div>

          {/* 数量选择 */}
          <div className="mb-6">
            <p className="text-sm text-[#333] font-medium mb-2">购买数量</p>
            <QuantitySelector value={quantity} onChange={onQuantityChange} />
          </div>

          {/* 确认按钮 */}
          <button
            onClick={onConfirm}
            className="w-full h-12 bg-gradient-to-r from-[#FF6B6B] to-[#FF4D4F] text-white text-base font-medium rounded-full active:opacity-90"
          >
            {actionType === 'cart' ? '确认' : '立即购买'}
          </button>
        </div>
      </div>
    </>
  );
}

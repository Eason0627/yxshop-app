
import { useState, useEffect } from 'react';
import { getSpecsForProduct, SpecOption } from '../../../mocks/specOptions';

interface CartSpecDrawerProps {
  visible: boolean;
  productName: string;
  productImage: string;
  price: number;
  originalPrice: number;
  currentSpecs: string;
  onClose: () => void;
  onConfirm: (newSpecs: string) => void;
}

export default function CartSpecDrawer({
  visible,
  productName,
  productImage,
  price,
  originalPrice,
  currentSpecs,
  onClose,
  onConfirm,
}: CartSpecDrawerProps) {
  const [specGroups, setSpecGroups] = useState<SpecOption[]>([]);
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [animating, setAnimating] = useState(false);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (visible) {
      const groups = getSpecsForProduct(productName);
      setSpecGroups(groups);

      const parsed: Record<string, string> = {};
      if (currentSpecs) {
        const parts = currentSpecs.split('，').map((s) => s.trim());
        groups.forEach((group) => {
          const match = parts.find((p) => group.values.some((v) => p.includes(v)));
          if (match) {
            const matchedValue = group.values.find((v) => match.includes(v));
            if (matchedValue) parsed[group.label] = matchedValue;
          }
        });
        groups.forEach((group) => {
          if (!parsed[group.label]) {
            parsed[group.label] = group.values[0];
          }
        });
      } else {
        groups.forEach((group) => {
          parsed[group.label] = group.values[0];
        });
      }
      setSelections(parsed);

      requestAnimationFrame(() => {
        setShow(true);
        setAnimating(true);
      });
    } else {
      setShow(false);
      setTimeout(() => setAnimating(false), 300);
    }
  }, [visible, productName, currentSpecs]);

  const handleClose = () => {
    setShow(false);
    setTimeout(() => onClose(), 280);
  };

  const handleSelect = (label: string, value: string) => {
    setSelections((prev) => ({ ...prev, [label]: value }));
  };

  const handleConfirm = () => {
    const specStr = specGroups.map((g) => selections[g.label] || g.values[0]).join('，');
    setShow(false);
    setTimeout(() => onConfirm(specStr), 280);
  };

  if (!visible && !animating) return null;

  const selectedSummary = specGroups.map((g) => selections[g.label] || g.values[0]).join('，');

  return (
    <>
      <div
        className="fixed inset-0 z-50 transition-opacity duration-300"
        style={{
          backgroundColor: show ? 'rgba(0,0,0,0.45)' : 'rgba(0,0,0,0)',
        }}
        onClick={handleClose}
      />

      <div
        className="fixed bottom-0 left-0 right-0 z-50 w-full bg-white rounded-t-[20px] transition-transform duration-300 ease-out"
        style={{
          transform: show ? 'translateY(0)' : 'translateY(100%)',
          paddingBottom: 'max(16px, env(safe-area-inset-bottom))',
          maxHeight: '75vh',
        }}
      >
        <div className="px-4 pt-4 pb-3 flex gap-3 border-b border-[#F0F0F5]">
          <div className="w-[76px] h-[76px] rounded-xl overflow-hidden bg-[#F8F8FA] flex-shrink-0">
            <img src={productImage} alt="" className="w-full h-full object-cover" />
          </div>
          <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
            <div className="flex items-baseline gap-0.5">
              <span className="text-[13px] text-[#FF4D4F] font-semibold">¥</span>
              <span className="text-[22px] font-bold text-[#FF4D4F] leading-none tracking-tight">
                {price}
              </span>
              {originalPrice > price && (
                <span className="text-[11px] text-[#C8C8D0] line-through ml-1.5">
                  ¥{originalPrice}
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#999] leading-tight mt-1 truncate">
              已选：{selectedSummary}
            </p>
          </div>
          <button
            onClick={handleClose}
            className="w-7 h-7 flex items-center justify-center self-start -mr-1 -mt-0.5 rounded-full bg-[#F5F5F8] active:bg-[#EBEBF0]"
          >
            <i className="ri-close-line text-[16px] text-[#999]"></i>
          </button>
        </div>

        <div className="px-4 pt-3 pb-2 overflow-y-auto" style={{ maxHeight: 'calc(75vh - 200px)' }}>
          {specGroups.map((group) => (
            <div key={group.label} className="mb-4">
              <p className="text-[13px] text-[#333] font-medium mb-2.5">{group.label}</p>
              <div className="flex flex-wrap gap-2">
                {group.values.map((val) => {
                  const isSelected = selections[group.label] === val;
                  return (
                    <button
                      key={val}
                      onClick={() => handleSelect(group.label, val)}
                      className={`px-3.5 py-[7px] text-[12px] rounded-lg border transition-all duration-200 active:scale-[0.97] ${
                        isSelected
                          ? 'border-[#FF4D4F] bg-[#FFF5F5] text-[#FF4D4F] font-medium shadow-[0_0_0_0.5px_#FF4D4F]'
                          : 'border-[#EBEBF0] bg-[#FAFAFA] text-[#555] active:bg-[#F0F0F5]'
                      }`}
                    >
                      {val}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="px-4 pt-1">
          <button
            onClick={handleConfirm}
            className="w-full h-[46px] bg-[#FF4D4F] text-white text-[15px] font-medium rounded-full active:opacity-90 transition-opacity shadow-[0_4px_12px_rgba(255,77,79,0.3)]"
          >
            确认
          </button>
        </div>
      </div>
    </>
  );
}

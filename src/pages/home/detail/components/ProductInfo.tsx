import type { AppProductVo } from '../../../../types/backend';
import { parseTextList } from '../../../../utils/backendMappers';

interface ProductInfoProps {
  product: AppProductVo;
}

export default function ProductInfo({ product }: ProductInfoProps) {
  const features = parseTextList(product.features);
  const specs = parseTextList(product.specs);
  // promotions 结构: { tag, tagColor, tagBg, calculation: PromotionCalculateVo }
  // 只显示有意义的文字：tag + 优惠金额
  const promotions: string[] = (() => {
    if (!product.promotions || typeof product.promotions !== 'object') return [];
    const p = product.promotions as Record<string, unknown>;
    const result: string[] = [];
    if (typeof p.tag === 'string' && p.tag) result.push(p.tag);
    const calc = p.calculation as Record<string, unknown> | undefined;
    if (calc) {
      const actDiscount = Number(calc.activityDiscount ?? 0);
      const couponDiscount = Number(calc.couponDiscount ?? 0);
      if (actDiscount > 0) result.push(`活动优惠 -¥${actDiscount}`);
      if (couponDiscount > 0) result.push(`可用券 -¥${couponDiscount}`);
    }
    return result;
  })();

  return (
    <div className="bg-white px-4 py-3 mb-2">
      {promotions.length > 0 && (
        <div className="mb-3 bg-gradient-to-r from-[#FFF7ED] to-[#FFF1F0] rounded-lg px-3 py-2.5 border border-[#FFE4E1]">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 flex items-center justify-center">
              <i className="ri-price-tag-3-fill text-[#FF6B35] text-base"></i>
            </div>
            <div className="flex-1">
              <div className="text-[13px] font-semibold text-[#FF6B35]">当前商品可参与活动</div>
              <div className="text-[12px] text-[#FF6B35] font-medium mt-0.5">
                {promotions.slice(0, 2).map(String).join(' / ')}
              </div>
            </div>
          </div>
        </div>
      )}

      {(product.subtitle) && (
        <div className="mb-3">
          <h4 className="text-[13px] text-[#333] font-semibold mb-2 flex items-center gap-1.5">
            <div className="w-4 h-4 flex items-center justify-center">
              <i className="ri-shield-check-line text-[#165DFF] text-sm"></i>
            </div>
            商品介绍
          </h4>
          <p className="text-[12px] text-[#666] leading-[1.8] pl-[22px]">
            {product.subtitle}
          </p>
        </div>
      )}

      {features.length > 0 && (
        <div className="mb-3">
          <h4 className="text-[13px] text-[#333] font-semibold mb-2 flex items-center gap-1.5">
            <div className="w-4 h-4 flex items-center justify-center">
              <i className="ri-star-smile-line text-[#165DFF] text-sm"></i>
            </div>
            商品卖点
          </h4>
          <div className="grid grid-cols-2 gap-2 pl-[22px]">
            {features.map((feat, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <div className="w-[5px] h-[5px] rounded-full bg-[#165DFF]/60 flex-shrink-0"></div>
                <span className="text-[12px] text-[#666]">{feat}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {specs.length > 0 && (
        <div>
          <h4 className="text-[13px] text-[#333] font-semibold mb-2 flex items-center gap-1.5">
            <div className="w-4 h-4 flex items-center justify-center">
              <i className="ri-file-list-3-line text-[#165DFF] text-sm"></i>
            </div>
            规格参数
          </h4>
          <div className="pl-[22px] space-y-1.5">
            {specs.map((spec, idx) => {
              const parts = spec.split(/[:：]/);
              return (
                <div key={idx} className="flex items-center text-[12px]">
                  <span className="text-[#999] w-14 flex-shrink-0">{parts[0]}</span>
                  <span className="text-[#666]">{parts.slice(1).join('：') || spec}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

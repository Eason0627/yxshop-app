import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { shopApi } from '../../../api';
import type { ShopVo } from '../../../types/backend';
import { pageRecords } from '../../../utils/backendMappers';

export default function BrandListPage() {
  const navigate = useNavigate();
  const [brands, setBrands] = useState<ShopVo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    shopApi.brands(1, 50)
      .then((page) => {
        if (mounted) setBrands(pageRecords(page));
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="fixed inset-0 bg-[#F5F5F5] flex flex-col">
      <div className="flex-shrink-0 bg-white border-b border-[#F0F0F0] z-40">
        <div className="h-[56px] flex items-center px-4">
          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 flex items-center justify-center active:bg-[#F5F5F5] rounded-lg transition-colors"
          >
            <i className="ri-arrow-left-line text-xl text-[#333333]"></i>
          </button>
          <h1 className="flex-1 text-center text-base font-semibold text-[#333333] pr-9">品牌推荐</h1>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4" style={{ WebkitOverflowScrolling: 'touch' }}>
        <div className="flex items-center gap-2 mb-4">
          <i className="ri-award-fill text-[#165DFF] text-sm"></i>
          <span className="text-xs text-[#666]">
            共 <span className="text-[#165DFF] font-semibold">{brands.length}</span> 个推荐品牌
          </span>
        </div>

        {loading ? (
          <div className="flex justify-center py-20 text-sm text-[#999]">
            <i className="ri-loader-4-line animate-spin mr-2 text-[#165DFF]" />
            加载品牌中...
          </div>
        ) : brands.length === 0 ? (
          <div className="py-20 text-center text-sm text-[#999]">暂无品牌店铺</div>
        ) : (
          <div className="space-y-3">
            {brands.map((brand) => {
              const logo = brand.logo || brand.avatar || brand.shopImage || '';
              const name = brand.displayName || brand.shopName;
              return (
                <button
                  key={String(brand.shopId)}
                  onClick={() => navigate(`/shop/${brand.shopId}`)}
                  className="w-full bg-white rounded-2xl overflow-hidden active:scale-[0.98] transition-transform cursor-pointer text-left"
                >
                  <div className="p-4 flex items-center gap-4">
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#F5F5F5] flex-shrink-0">
                      {logo && <img src={logo} alt={name} className="w-full h-full object-cover" />}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-base font-semibold text-[#333]">{name}</h3>
                        {brand.discountLabel && (
                          <span className="bg-[#FFF1F0] text-[#FF4D4F] text-[10px] px-1.5 py-0.5 rounded">
                            {brand.discountLabel}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#999] mb-2 truncate">{brand.shopDescription || brand.location}</p>
                      <div className="flex items-center gap-4 text-[10px] text-[#999]">
                        <span>粉丝 {brand.followers || 0}</span>
                        <span>商品 {brand.productCount || 0}</span>
                        <span>好评 {brand.rating || '5.0'}</span>
                      </div>
                    </div>

                    <i className="ri-arrow-right-s-line text-lg text-[#CCC] flex-shrink-0"></i>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        <div className="py-6 text-center">
          <p className="text-xs text-[#BBBBBB]">— 已加载全部品牌 —</p>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PriceTag from '../../../../components/base/PriceTag';
import ProductBadge from '../../../../components/base/ProductBadge';
import { productApi } from '../../../../api';
import type { AppProductVo, ID } from '../../../../types/backend';
import { pageRecords, productMainImage } from '../../../../utils/backendMappers';

interface RecommendProductsProps {
  currentId: ID;
}

export default function RecommendProducts({ currentId }: RecommendProductsProps) {
  const navigate = useNavigate();
  const [recommendations, setRecommendations] = useState<AppProductVo[]>([]);

  useEffect(() => {
    productApi.recommendations({ scene: 'detail', pageNum: 1, pageSize: 7 })
      .then((page) => {
        setRecommendations(
          pageRecords(page)
            .filter(item => String(item.id) !== String(currentId))
            .slice(0, 6)
        );
      })
      .catch(() => setRecommendations([]));
  }, [currentId]);

  if (recommendations.length === 0) return null;

  return (
    <div className="bg-white mt-2 px-4 py-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-[#333]">相关推荐</h3>
        <span className="text-[10px] text-[#999]">猜你喜欢</span>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {recommendations.map((item) => (
          <div
            key={String(item.id)}
            onClick={() => {
              navigate(`/detail/${item.id}`);
              window.scrollTo(0, 0);
            }}
            className="bg-[#F8F8FA] rounded-lg overflow-hidden active:scale-[0.97] transition-transform"
            data-product-shop
          >
            <div className="relative w-full aspect-square overflow-hidden">
              <img
                src={productMainImage(item)}
                alt={item.name}
                className="w-full h-full object-cover object-top"
              />
              {item.tag && (
                <ProductBadge
                  text={item.tag}
                  color={item.tagColor}
                  bgColor={item.tagBg}
                  className="absolute top-1 left-1 !text-[8px]"
                />
              )}
            </div>
            <div className="p-2">
              <p className="text-[11px] text-[#333] line-clamp-2 leading-[1.4] min-h-[2em]">
                {item.name}
              </p>
              <PriceTag price={item.price} size="small" className="mt-1" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

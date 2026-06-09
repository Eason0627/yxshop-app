import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { marketingApi, productApi } from '../../../api';
import type { AppProductVo, RankingListVo } from '../../../types/backend';
import { pageRecords, productMainImage } from '../../../utils/backendMappers';

interface HotRankListProps {
  showCount?: number;
}

function parseRankingProducts(ranking?: RankingListVo): AppProductVo[] {
  if (!ranking?.items) return [];
  try {
    const parsed = JSON.parse(ranking.items);
    return Array.isArray(parsed) ? parsed.filter((item) => item && typeof item === 'object' && 'id' in item) : [];
  } catch {
    return [];
  }
}

export default function HotRankList({ showCount = 5 }: HotRankListProps) {
  const navigate = useNavigate();
  const [rankingProducts, setRankingProducts] = useState<AppProductVo[]>([]);
  const [fallbackProducts, setFallbackProducts] = useState<AppProductVo[]>([]);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      marketingApi.rankings(),
      productApi.feed({ pageNum: 1, pageSize: showCount, status: 1, auditStatus: 'Approved', sortBy: 'sales' }),
    ]).then(([rankings, productPage]) => {
      if (!mounted) return;
      setRankingProducts(parseRankingProducts(rankings[0]));
      setFallbackProducts(pageRecords(productPage));
    }).catch(() => {
      if (!mounted) return;
      setRankingProducts([]);
      setFallbackProducts([]);
    });
    return () => {
      mounted = false;
    };
  }, [showCount]);

  const displayList = useMemo(() => {
    const source = rankingProducts.length > 0 ? rankingProducts : fallbackProducts;
    return source.slice(0, showCount);
  }, [fallbackProducts, rankingProducts, showCount]);

  const getRankStyle = (rank: number) => {
    switch (rank) {
      case 1:
        return { bg: 'bg-gradient-to-br from-[#FFD700] to-[#FFA500]', text: 'text-white' };
      case 2:
        return { bg: 'bg-gradient-to-br from-[#C0C0C0] to-[#A8A8A8]', text: 'text-white' };
      case 3:
        return { bg: 'bg-gradient-to-br from-[#CD7F32] to-[#B8860B]', text: 'text-white' };
      default:
        return { bg: 'bg-[#F5F5F5]', text: 'text-[#666]' };
    }
  };

  if (displayList.length === 0) return null;

  return (
    <div className="bg-white px-4 py-3">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <i className="ri-fire-fill text-[#FF4D4F] text-lg"></i>
          <h2 className="text-base font-semibold text-[#333]">热销榜单</h2>
        </div>
        <button onClick={() => navigate('/rank')} className="flex items-center gap-1.5 active:opacity-70">
          <span className="text-xs text-[#999]">查看完整榜单</span>
          <div className="w-3 h-3 flex items-center justify-center">
            <i className="ri-arrow-right-s-line text-sm text-[#999]"></i>
          </div>
        </button>
      </div>

      <div className="space-y-2">
        {displayList.map((item, index) => {
          const rank = index + 1;
          const rankStyle = getRankStyle(rank);
          return (
            <button
              key={String(item.id)}
              onClick={() => navigate(`/detail/${item.id}`)}
              className="w-full flex items-center gap-3 p-2 rounded-lg active:bg-[#F5F5F5] transition-colors"
            >
              <div className={`flex-shrink-0 w-7 h-7 ${rankStyle.bg} rounded-md flex items-center justify-center ${rankStyle.text} font-bold text-sm`}>
                {rank}
              </div>

              <div className="flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden bg-[#F5F5F5]">
                <img
                  src={productMainImage(item)}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 min-w-0 text-left">
                <p className="text-sm text-[#333] font-medium line-clamp-1 mb-1">
                  {item.name}
                </p>
                <div className="flex items-center gap-2 mb-1">
                  {item.shopLogo && (
                    <img
                      src={item.shopLogo}
                      alt={item.shopName || ''}
                      className="w-4 h-4 rounded-full object-cover"
                    />
                  )}
                  <span className="text-[10px] text-[#999] truncate">
                    {item.shopName || item.brandName || '平台自营'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#FF4D4F] font-semibold">
                    ¥{item.price}
                  </span>
                  {item.originalPrice && (
                    <span className="text-[10px] text-[#999] line-through">
                      ¥{item.originalPrice}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex-shrink-0 text-right">
                <div className="text-[10px] text-[#999] mb-0.5">销量</div>
                <div className="text-xs text-[#FF4D4F] font-semibold">
                  {(item.sales || 0).toLocaleString()}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

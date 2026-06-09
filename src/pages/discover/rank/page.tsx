import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../../components/feature/Navbar';
import { marketingApi, productApi } from '../../../api';
import type { AppProductVo, ID, RankingListVo } from '../../../types/backend';
import { productMainImage } from '../../../utils/backendMappers';

export default function RankPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [rankings, setRankings] = useState<RankingListVo[]>([]);
  const [fallbackProducts, setFallbackProducts] = useState<AppProductVo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      marketingApi.rankings(),
      productApi.feed({ pageNum: 1, pageSize: 20, status: 1, auditStatus: 'Approved', sortBy: 'sales' }),
    ])
      .then(([rankingList, productPage]) => {
        if (!mounted) return;
        setRankings(rankingList);
        const products = Array.isArray(productPage.records) ? productPage.records : productPage.list || [];
        setFallbackProducts(products);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const tabs = rankings.length > 0 ? rankings.map((item) => item.name) : ['综合热销'];
  const products = useMemo(() => {
    const ranking = rankings[activeTab];
    if (!ranking?.items) return fallbackProducts;
    try {
      const parsed = JSON.parse(ranking.items);
      if (!Array.isArray(parsed)) return fallbackProducts;
      const products = parsed.filter((item) => item && typeof item === 'object' && 'id' in item) as AppProductVo[];
      return products.length > 0 ? products : fallbackProducts;
    } catch {
      return fallbackProducts;
    }
  }, [activeTab, fallbackProducts, rankings]);

  const toggleLike = (id: ID, e: React.MouseEvent) => {
    e.stopPropagation();
    const key = String(id);
    setLikedIds(prev => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  };

  const formatSales = (sales?: number) => {
    const value = sales || 0;
    return value > 9999 ? `${(value / 10000).toFixed(1)}万` : `${value}`;
  };

  const top3 = products.slice(0, 3);
  const rest = products.slice(3);

  const getRankStyle = (rank: number) => {
    if (rank === 1) return 'bg-[#FF4D4F] text-white';
    if (rank === 2) return 'bg-[#FF7A45] text-white';
    if (rank === 3) return 'bg-[#FFA940] text-white';
    return 'bg-[#F0F0F0] text-[#999]';
  };

  return (
    <div className="fixed inset-0 bg-white flex flex-col overflow-hidden">
      <Navbar
        showBack
        title="热销榜单"
        showSearch={false}
        showMessage={false}
        rightContent={
          <div className="flex items-center gap-1 bg-[#FFF7F0] rounded-full px-2.5 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D4F] inline-block animate-pulse"></span>
            <span className="text-[10px] text-[#FF7A45] font-medium">实时更新</span>
          </div>
        }
      />

      <div className="flex-shrink-0 bg-white" style={{ paddingTop: '50px' }}>
        <div className="flex px-4 pb-2.5 gap-2 overflow-x-auto scrollbar-hide">
          {tabs.map((tab, i) => (
            <button
              key={tab}
              onClick={() => setActiveTab(i)}
              className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                activeTab === i ? 'bg-[#222] text-white' : 'bg-[#F5F5F5] text-[#666]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="h-px bg-[#F0F0F0]"></div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide bg-[#F7F7F7]" style={{ WebkitOverflowScrolling: 'touch' }}>
        {loading ? (
          <div className="py-20 text-center text-sm text-[#999]">
            <i className="ri-loader-4-line animate-spin mr-2 text-[#FF4D4F]" />
            加载榜单中...
          </div>
        ) : products.length === 0 ? (
          <div className="py-20 text-center text-sm text-[#999]">暂无榜单商品</div>
        ) : (
          <>
            <div className="bg-white px-3 pt-4 pb-3">
              <div className="flex items-center gap-1.5 mb-3 px-1">
                <div className="w-4 h-4 flex items-center justify-center">
                  <i className="ri-fire-fill text-[#FF4D4F] text-sm"></i>
                </div>
                <span className="text-[13px] font-bold text-[#222]">销量 TOP 3</span>
              </div>

              <div className="flex gap-2">
                {top3.map((item, index) => (
                  <button
                    key={String(item.id)}
                    onClick={() => navigate(`/detail/${item.id}`)}
                    className="flex-1 bg-[#FAFAFA] rounded-xl overflow-hidden active:opacity-80 transition-opacity"
                    data-product-shop
                  >
                    <div className="relative w-full aspect-square overflow-hidden">
                      <img src={productMainImage(item)} alt={item.name} className="w-full h-full object-cover object-top" />
                      <div className={`absolute top-1.5 left-1.5 w-5 h-5 rounded-md ${getRankStyle(index + 1)} flex items-center justify-center`}>
                        <span className="text-[10px] font-black">{index + 1}</span>
                      </div>
                    </div>

                    <div className="px-2 py-2">
                      <p className="text-[10px] text-[#333] font-medium line-clamp-2 leading-[1.4] text-left min-h-[28px]">{item.name}</p>
                      <div className="flex items-baseline gap-0.5 mt-1.5">
                        <span className="text-[9px] text-[#FF4D4F] font-bold">¥</span>
                        <span className="text-[#FF4D4F] font-black text-sm">{item.price}</span>
                      </div>
                      <div className="flex items-center gap-0.5 mt-1">
                        <i className="ri-fire-fill text-[#FF7A45] text-[9px]"></i>
                        <span className="text-[9px] text-[#999]">{formatSales(item.sales)}人付款</span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="h-2"></div>

            <div className="bg-white">
              <div className="flex items-center gap-1.5 px-4 pt-3 pb-2">
                <div className="w-4 h-4 flex items-center justify-center">
                  <i className="ri-bar-chart-fill text-[#FF7A45] text-sm"></i>
                </div>
                <span className="text-[13px] font-bold text-[#222]">更多热销好物</span>
              </div>

              {rest.map((item, index) => {
                const isLiked = likedIds.has(String(item.id));
                return (
                  <div key={String(item.id)}>
                    <div
                      onClick={() => navigate(`/detail/${item.id}`)}
                      className="flex items-center gap-3 px-4 py-3 active:bg-[#FAFAFA] transition-colors cursor-pointer"
                      data-product-shop
                    >
                      <div className="flex-shrink-0 w-6 text-center">
                        <div className={`w-5 h-5 rounded-md ${getRankStyle(index + 4)} flex items-center justify-center mx-auto`}>
                          <span className="text-[10px] font-black">{index + 4}</span>
                        </div>
                      </div>

                      <div className="flex-shrink-0 w-[72px] h-[72px] rounded-xl overflow-hidden bg-[#F8F8F8]">
                        <img src={productMainImage(item)} alt={item.name} className="w-full h-full object-cover object-top" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] text-[#222] font-medium line-clamp-2 leading-[1.4] mb-1">{item.name}</p>
                        <div className="flex items-center gap-1.5 mb-1.5">
                          <span className="text-[10px] text-[#999] truncate max-w-[120px]">{item.shopName}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[#FF4D4F] font-black text-[15px]">¥{item.price}</span>
                          {item.originalPrice && <span className="text-[10px] text-[#CCC] line-through">¥{item.originalPrice}</span>}
                        </div>
                      </div>

                      <div className="flex-shrink-0 flex flex-col items-end gap-1.5">
                        <span className="text-[10px] text-[#999]">{formatSales(item.sales)}</span>
                        <button onClick={(e) => toggleLike(item.id, e)} className="w-7 h-7 flex items-center justify-center active:opacity-70">
                          <i className={`${isLiked ? 'ri-heart-3-fill text-[#FF4D4F]' : 'ri-heart-3-line text-[#DDD]'} text-lg`}></i>
                        </button>
                      </div>
                    </div>
                    {index < rest.length - 1 && <div className="mx-4 h-px bg-[#F5F5F5]"></div>}
                  </div>
                );
              })}
            </div>
          </>
        )}

        <div className="py-6 px-4 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#ECECEC]"></div>
          <span className="text-[10px] text-[#CCC]">数据来源于平台真实销量</span>
          <div className="h-px flex-1 bg-[#ECECEC]"></div>
        </div>
      </div>
    </div>
  );
}


import { useNavigate } from 'react-router-dom';
import type { WaterfallItem } from '../../../types/waterfall';

interface PodiumCardProps {
  item: WaterfallItem;
}

const getRankStyle = (rank: number) => {
  if (rank === 1) return 'bg-[#FF4D4F] text-white';
  if (rank === 2) return 'bg-[#FF7A45] text-white';
  if (rank === 3) return 'bg-[#FFA940] text-white';
  return 'bg-[#F0F0F0] text-[#999]';
};

export default function PodiumCard({ item }: PodiumCardProps) {
  const navigate = useNavigate();
  const podiumItems = item.podiumItems ?? [];

  const sorted = [...podiumItems].sort((a, b) => a.rank - b.rank);

  return (
    <div className="mb-3 bg-white rounded-2xl overflow-hidden shadow-sm">
      {/* 标题栏 */}
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-[#F5F5F5]">
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 flex items-center justify-center">
            <i className="ri-fire-fill text-[#FF4D4F] text-xs"></i>
          </div>
          <span className="text-[#222] font-bold text-xs">热销榜 TOP3</span>
        </div>
        <button
          onClick={() => navigate('/rank')}
          className="flex items-center gap-0.5 active:opacity-70"
        >
          <span className="text-[#999] text-[10px]">更多</span>
          <i className="ri-arrow-right-s-line text-[#CCC] text-xs"></i>
        </button>
      </div>

      {/* 商品列表 */}
      <div className="px-2.5 py-2.5 flex flex-col gap-2">
        {sorted.map((product) => (
          <button
            key={product.id}
            onClick={() => navigate(`/detail/${product.id}`)}
            className="flex items-center gap-2 active:bg-[#FAFAFA] rounded-lg transition-colors p-1"
          >
            {/* 排名 */}
            <div className={`w-4.5 h-4.5 min-w-[18px] rounded ${getRankStyle(product.rank)} flex items-center justify-center`}>
              <span className="text-[9px] font-black">{product.rank}</span>
            </div>

            {/* 商品图 */}
            <div className="w-10 h-10 rounded-lg overflow-hidden bg-[#F8F8F8] flex-shrink-0">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover object-top"
              />
            </div>

            {/* 信息 */}
            <div className="flex-1 min-w-0 text-left">
              <p className="text-[10px] text-[#333] font-medium line-clamp-1 leading-tight">
                {product.name}
              </p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[#FF4D4F] font-bold text-[11px]">¥{product.price.toLocaleString()}</span>
                <span className="text-[8px] text-[#BBB]">
                  {product.sales > 9999 ? `${(product.sales / 10000).toFixed(1)}万` : product.sales}人付款
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

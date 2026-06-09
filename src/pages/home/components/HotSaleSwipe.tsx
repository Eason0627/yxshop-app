import { useNavigate } from 'react-router-dom';

interface HotSaleProduct {
  id: string;
  name: string;
  price: number;
  image: string;
  rank: number;
  sales: number;
}

interface HotSaleSwipeProps {
  products: HotSaleProduct[];
}

export default function HotSaleSwipe({ products }: HotSaleSwipeProps) {
  const navigate = useNavigate();

  return (
    <div className="bg-white rounded-xl overflow-hidden">
      <div className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-[#FF4D4F] to-[#FF7875]">
        <i className="ri-fire-fill text-white text-xl"></i>
        <span className="text-white font-semibold text-base">热销榜单</span>
      </div>
      
      <div className="overflow-x-auto scrollbar-hide">
        <div className="flex gap-3 px-4 py-4" style={{ width: 'max-content' }}>
          {products.map((product) => (
            <button
              key={product.id}
              onClick={() => navigate(`/detail/${product.id}`)}
              className="flex-shrink-0 w-[140px] bg-[#F5F5F5] rounded-lg overflow-hidden active:opacity-70 transition-opacity"
            >
              <div className="relative">
                <img 
                  src={product.image} 
                  alt={product.name}
                  className="w-full h-[140px] object-cover"
                />
                <div className={`absolute top-2 left-2 w-6 h-6 flex items-center justify-center rounded text-xs font-bold ${
                  product.rank === 1 ? 'bg-[#FF4D4F] text-white' :
                  product.rank === 2 ? 'bg-[#FF7A45] text-white' :
                  product.rank === 3 ? 'bg-[#FFA940] text-white' :
                  'bg-[#999999] text-white'
                }`}>
                  {product.rank}
                </div>
              </div>
              
              <div className="p-2">
                <p className="text-xs text-[#333333] line-clamp-2 text-left h-8 leading-4">
                  {product.name}
                </p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[#FF4D4F] font-semibold text-sm">¥{product.price}</span>
                  <span className="text-[0.625rem] text-[#999999]">{(product.sales / 1000).toFixed(1)}k人付款</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

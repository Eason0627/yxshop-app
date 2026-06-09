import { useNavigate } from 'react-router-dom';

interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  category: string;
  sales: number;
  rating: number;
}

interface ProductGridProps {
  title: string;
  products: Product[];
  showMore?: boolean;
}

export default function ProductGrid({ title, products, showMore = false }: ProductGridProps) {
  const navigate = useNavigate();

  return (
    <div className="bg-white rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#F0F0F0]">
        <h2 className="text-[#333333] font-semibold text-base">{title}</h2>
        {showMore && (
          <button className="text-[#666666] text-xs flex items-center gap-1 active:opacity-70">
            <span>更多</span>
            <i className="ri-arrow-right-s-line text-sm"></i>
          </button>
        )}
      </div>
      
      <div className="grid grid-cols-2 gap-3 p-3">
        {products.map((product) => (
          <button
            key={product.id}
            onClick={() => navigate(`/detail/${product.id}`)}
            className="bg-[#F5F5F5] rounded-xl overflow-hidden active:opacity-90 transition-opacity"
          >
            <div className="relative w-full aspect-square">
              <img 
                src={product.image} 
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {product.sales > 3000 && (
                <div className="absolute top-2 right-2 bg-[#FF4D4F] text-white text-[0.625rem] px-2 py-0.5 rounded">
                  热销
                </div>
              )}
            </div>
            
            <div className="p-2">
              <p className="text-xs text-[#333333] line-clamp-2 text-left h-8 leading-4 mb-2">
                {product.name}
              </p>
              
              <div className="flex items-center gap-1 mb-2">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <i 
                      key={i}
                      className={`${i < Math.floor(product.rating) ? 'ri-star-fill text-[#FAAD14]' : 'ri-star-line text-[#D9D9D9]'} text-[0.625rem]`}
                    ></i>
                  ))}
                </div>
                <span className="text-[0.625rem] text-[#999999]">{product.sales}人购买</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-baseline gap-1">
                  <span className="text-[#FF4D4F] font-semibold text-base">¥{product.price}</span>
                  {product.originalPrice && (
                    <span className="text-[#999999] text-[0.625rem] line-through">¥{product.originalPrice}</span>
                  )}
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

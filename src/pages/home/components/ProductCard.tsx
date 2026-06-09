import { useNavigate } from 'react-router-dom';

interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice: number;
  image: string;
  sales: number;
  rating: number;
}

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/detail/${product.id}`)}
      className="bg-white rounded-xl overflow-hidden shadow-card active:scale-98 transition-transform"
      data-product-shop
    >
      <div className="relative aspect-square bg-[#F5F5F5] overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover"
        />
      </div>
      
      <div className="p-3 space-y-2">
        <h3 className="text-sm text-[#333333] font-normal line-clamp-2 leading-relaxed min-h-[2.5rem]">
          {product.name}
        </h3>
        
        <div className="flex items-center gap-1">
          <span className="text-xs text-danger font-normal">¥</span>
          <span className="text-lg text-danger font-semibold">{product.price}</span>
          <span className="text-xs text-[#999999] line-through ml-1">¥{product.originalPrice}</span>
        </div>
        
        <div className="flex items-center justify-between text-[0.625rem] text-[#999999]">
          <span>{product.sales}人付款</span>
        </div>
      </div>
    </div>
  );
}

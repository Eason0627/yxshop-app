
import React from 'react';
import { useNavigate } from 'react-router-dom';

interface BrandProduct {
  id: string;
  name: string;
  price: number;
  image: string;
}

interface BrandZoneProps {
  shopId: string;
  brandName: string;
  brandImage: string;
  products: BrandProduct[];
}

export default function BrandZone({
  shopId,
  brandName,
  brandImage,
  products,
}: BrandZoneProps) {
  const navigate = useNavigate();

  // Defensive guard: ensure required props are present
  if (!shopId || !brandName || !brandImage) {
    console.error('BrandZone: missing required props', { shopId, brandName, brandImage });
    return null;
  }

  return (
    <div className="bg-white rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-[#FF6B00] to-[#FF8C3A]">
        <div className="flex items-center gap-2">
          <i className="ri-store-3-fill text-white text-lg"></i>
          <span className="text-white font-semibold text-base">{brandName}</span>
        </div>
        <button
          onClick={() => navigate(`/shop/${shopId}`)}
          className="text-white/90 text-xs flex items-center gap-1 active:opacity-70"
        >
          <span>进店逛逛</span>
          <i className="ri-arrow-right-s-line text-sm"></i>
        </button>
      </div>

      <div className="flex gap-3 p-3">
        <div
          className="flex-shrink-0 w-[160px] h-[200px] rounded-lg overflow-hidden cursor-pointer active:opacity-90"
          onClick={() => navigate(`/shop/${shopId}`)}
        >
          <img
            src={brandImage}
            alt={brandName}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex-1 flex flex-col gap-3">
          {products
            .slice(0, 2)
            .map((product) => (
              <button
                key={product.id}
                onClick={() => navigate(`/detail/${product.id}`)}
                className="flex gap-2 bg-[#F5F5F5] rounded-lg p-2 active:opacity-70 transition-opacity"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-[80px] h-[80px] object-cover rounded-lg flex-shrink-0"
                />
                <div className="flex-1 flex flex-col justify-center items-start">
                  <p className="text-xs text-[#333333] line-clamp-2 text-left leading-4 mb-2">
                    {product.name}
                  </p>
                  <span className="text-[#FF4D4F] font-semibold text-sm">
                    ¥{product.price}
                  </span>
                </div>
              </button>
            ))}
        </div>
      </div>
    </div>
  );
}

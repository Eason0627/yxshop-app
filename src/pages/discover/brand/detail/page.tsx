import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { shopApi } from '../../../../api';
import type { AppProductVo, ShopVo } from '../../../../types/backend';
import { productMainImage } from '../../../../utils/backendMappers';

type SortType = 'default' | 'sales' | 'price_asc' | 'price_desc';

type BrandHomePayload = {
  shop: ShopVo;
  products: AppProductVo[];
  productCount: number;
};

export default function BrandPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [sortType, setSortType] = useState<SortType>('default');
  const [brand, setBrand] = useState<ShopVo | null>(null);
  const [products, setProducts] = useState<AppProductVo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }
    let mounted = true;
    shopApi.brandHome(id, 40)
      .then((payload) => {
        if (!mounted) return;
        const brandHome = payload as BrandHomePayload;
        setBrand(brandHome.shop || null);
        setProducts(Array.isArray(brandHome.products) ? brandHome.products : []);
      })
      .catch(() => {
        if (!mounted) return;
        setBrand(null);
        setProducts([]);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [id]);

  const brandProducts = useMemo(() => {
    const sorted = [...products];
    switch (sortType) {
      case 'sales':
        sorted.sort((a, b) => (b.sales || 0) - (a.sales || 0));
        break;
      case 'price_asc':
        sorted.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
        break;
      case 'price_desc':
        sorted.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
        break;
      default:
        break;
    }
    return sorted;
  }, [products, sortType]);

  if (loading) {
    return (
      <div className="fixed inset-0 bg-white flex items-center justify-center">
        <div className="text-center text-[#999]">
          <i className="ri-loader-4-line text-4xl animate-spin mb-3"></i>
          <p className="text-sm">加载品牌中...</p>
        </div>
      </div>
    );
  }

  if (!brand) {
    return (
      <div className="fixed inset-0 bg-white flex items-center justify-center">
        <div className="text-center">
          <i className="ri-error-warning-line text-5xl text-gray-300 mb-3"></i>
          <p className="text-gray-400 text-sm">品牌不存在</p>
        </div>
      </div>
    );
  }

  const logo = brand.logo || brand.avatar || brand.shopImage || '';
  const name = brand.displayName || brand.shopName;

  return (
    <div className="fixed inset-0 bg-gray-50 flex flex-col">
      <div className="fixed top-0 left-0 right-0 bg-white z-50 shadow-sm">
        <div className="flex items-center justify-between px-4 h-14">
          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 flex items-center justify-center"
          >
            <i className="ri-arrow-left-line text-xl text-gray-800"></i>
          </button>
          <h1 className="text-base font-medium text-gray-800">品牌详情</h1>
          <button className="w-9 h-9 flex items-center justify-center">
            <i className="ri-share-line text-xl text-gray-800"></i>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide" style={{ paddingTop: '56px', paddingBottom: '24px', WebkitOverflowScrolling: 'touch' }}>
        <div className="bg-white px-4 py-5">
          <div className="flex items-start gap-4">
            <img src={logo} alt={name} className="w-16 h-16 rounded-xl object-cover bg-gray-100" />
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-semibold text-gray-800 mb-1 truncate">{name}</h2>
              <p className="text-xs text-gray-500 mb-2 line-clamp-2">{brand.shopDescription || brand.location || '品牌店铺'}</p>
              {brand.discountLabel && (
                <span className="inline-block px-2 py-0.5 bg-red-50 text-red-500 text-xs rounded">
                  {brand.discountLabel}
                </span>
              )}
            </div>
            <button className="px-4 py-1.5 bg-gradient-to-r from-teal-400 to-teal-500 text-white text-xs rounded-full">
              关注
            </button>
          </div>

          <div className="flex items-center justify-around mt-5 pt-4 border-t border-gray-100">
            <div className="text-center">
              <div className="text-lg font-semibold text-gray-800">{brand.productCount || brandProducts.length}</div>
              <div className="text-xs text-gray-400 mt-0.5">商品</div>
            </div>
            <div className="w-px h-8 bg-gray-100"></div>
            <div className="text-center">
              <div className="text-lg font-semibold text-gray-800">{brand.followers || 0}</div>
              <div className="text-xs text-gray-400 mt-0.5">粉丝</div>
            </div>
            <div className="w-px h-8 bg-gray-100"></div>
            <div className="text-center">
              <div className="text-lg font-semibold text-gray-800">{brand.rating || '5.0'}</div>
              <div className="text-xs text-gray-400 mt-0.5">评分</div>
            </div>
          </div>
        </div>

        <div className="mt-2 bg-white px-4 py-3 flex items-center gap-3">
          {[
            { key: 'default', label: '综合' },
            { key: 'sales', label: '销量' },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => setSortType(item.key as SortType)}
              className={`px-3 py-1.5 rounded-full text-xs transition-colors ${sortType === item.key ? 'bg-teal-500 text-white' : 'bg-gray-100 text-gray-600'}`}
            >
              {item.label}
            </button>
          ))}
          <button
            onClick={() => setSortType(sortType === 'price_asc' ? 'price_desc' : 'price_asc')}
            className={`px-3 py-1.5 rounded-full text-xs transition-colors flex items-center gap-1 ${
              sortType === 'price_asc' || sortType === 'price_desc'
                ? 'bg-teal-500 text-white'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            价格
            <i className={`text-xs ${sortType === 'price_desc' ? 'ri-arrow-down-line' : 'ri-arrow-up-line'}`}></i>
          </button>
        </div>

        <div className="mt-2 bg-white px-3 py-4">
          <div className="grid grid-cols-2 gap-3">
            {brandProducts.map((product) => (
              <button
                key={String(product.id)}
                onClick={() => navigate(`/detail/${product.id}`)}
                className="bg-white rounded-xl overflow-hidden active:opacity-80 transition-opacity text-left"
              >
                <div className="relative aspect-square bg-gray-100">
                  <img src={productMainImage(product)} alt={product.name} className="w-full h-full object-cover" />
                  {product.tag && (
                    <span
                      className="absolute top-2 left-2 px-2 py-0.5 text-xs rounded"
                      style={{ color: product.tagColor || '#fff', backgroundColor: product.tagBg || 'rgba(0,0,0,0.5)' }}
                    >
                      {product.tag}
                    </span>
                  )}
                </div>
                <div className="p-2.5">
                  <h3 className="text-sm text-gray-800 font-medium mb-1.5 line-clamp-2 leading-snug">{product.name}</h3>
                  <div className="flex items-baseline gap-1.5 mb-1">
                    <span className="text-red-500 text-base font-semibold">¥{Number(product.price || 0).toFixed(2)}</span>
                    {product.originalPrice && <span className="text-xs text-gray-400 line-through">¥{product.originalPrice}</span>}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-400">已售 {product.sales || 0}</span>
                    <div className="flex items-center gap-0.5">
                      <i className="ri-star-fill text-xs text-yellow-400"></i>
                      <span className="text-xs text-gray-500">{product.rating || '5.0'}</span>
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {brandProducts.length === 0 && (
            <div className="py-20 text-center">
              <i className="ri-inbox-line text-5xl text-gray-300 mb-3"></i>
              <p className="text-gray-400 text-sm">暂无商品</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

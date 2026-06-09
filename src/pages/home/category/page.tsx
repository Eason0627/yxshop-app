import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import TabBar from '../../../components/feature/TabBar';
import Navbar from '../../../components/feature/Navbar';
import Skeleton from '../../../components/base/Skeleton';
import { productApi } from '../../../api';
import type { AppProductVo, CategoryVo, ID } from '../../../types/backend';
import { pageRecords, productMainImage } from '../../../utils/backendMappers';

export default function CategoryPage() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [categories, setCategories] = useState<CategoryVo[]>([]);
  const [activeCategory, setActiveCategory] = useState<ID | null>(null);
  const [products, setProducts] = useState<AppProductVo[]>([]);
  const rightScrollRef = useRef<HTMLDivElement>(null);

  const currentCategory = categories.find((item) => String(item.categoryId) === String(activeCategory));

  const loadProducts = useCallback(async (categoryId: ID) => {
    const page = await productApi.feed({
      categoryId,
      pageNum: 1,
      pageSize: 40,
      status: 1,
      auditStatus: 'Approved',
    });
    setProducts(pageRecords(page));
  }, []);

  useEffect(() => {
    let mounted = true;
    const loadCategories = async () => {
      setIsLoading(true);
      try {
        const list = await productApi.categories();
        if (!mounted) return;
        setCategories(list);
        const first = list[0];
        setActiveCategory(first?.categoryId ?? null);
        if (first) {
          await loadProducts(first.categoryId);
        }
      } finally {
        if (mounted) setIsLoading(false);
      }
    };
    loadCategories();
    return () => {
      mounted = false;
    };
  }, [loadProducts]);

  const handleCategoryChange = async (id: ID) => {
    setActiveCategory(id);
    rightScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    setIsLoading(true);
    try {
      await loadProducts(id);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading && categories.length === 0) {
    return (
      <div className="fixed inset-0 bg-[#F6F6F6] flex flex-col">
        <div className="h-[50px] flex-shrink-0 bg-white border-b border-[#F0F0F0]" />
        <div className="flex flex-1 overflow-hidden">
          <div className="w-[72px] bg-white flex-shrink-0 flex flex-col pt-2">
            {[...Array(8)].map((_, i) => (
              <Skeleton key={i} className="mx-2 mb-1 h-14 rounded-md" />
            ))}
          </div>
          <div className="flex-1 p-3 grid grid-cols-2 gap-2 content-start">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="aspect-[3/4] rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-[#F2F3F5] flex flex-col">
      <Navbar showBack={false} showSearch={false} showMessage={false} variant="default" title="分类" />

      <div
        className="flex flex-1 overflow-hidden"
        style={{ paddingTop: '50px' }}
      >
        <div className="w-[72px] flex-shrink-0 bg-white overflow-y-auto scrollbar-hide border-r border-[#F0F0F0]">
          {categories.map((cat) => {
            const isActive = String(cat.categoryId) === String(activeCategory);
            return (
              <button
                key={String(cat.categoryId)}
                onClick={() => handleCategoryChange(cat.categoryId)}
                className={`w-full flex flex-col items-center justify-center gap-1 py-3 relative transition-colors ${
                  isActive ? 'bg-[#F2F3F5]' : 'bg-white'
                }`}
              >
                {isActive && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-primary rounded-r-sm" />
                )}
                <div
                  className={`w-9 h-9 overflow-hidden rounded-md flex items-center justify-center bg-[#F8F8F8] ${
                    isActive ? 'ring-1 ring-primary/20' : ''
                  }`}
                >
                  {cat.icon?.startsWith('ri-') ? (
                    /* Remix Icon 类名，渲染为字体图标 */
                    <i
                      className={`${cat.icon} text-[20px]`}
                      style={{ color: isActive ? '#FF6B00' : '#888' }}
                    />
                  ) : cat.icon || cat.imageUrl ? (
                    <img
                      src={cat.icon || cat.imageUrl}
                      alt={cat.categoryName}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <i className="ri-layout-grid-line text-lg text-[#999]" />
                  )}
                </div>
                <span
                  className={`text-[10px] leading-none ${
                    isActive ? 'text-primary font-semibold' : 'text-[#666]'
                  }`}
                >
                  {cat.categoryName}
                </span>
              </button>
            );
          })}
        </div>

        <div ref={rightScrollRef} className="flex-1 overflow-y-auto scrollbar-hide">
          {currentCategory && (
            <div className="relative mx-2.5 mt-2.5 rounded-lg overflow-hidden h-[80px] bg-gradient-to-r from-[#FF6B00] to-[#FF9F1A]">
              {(currentCategory.banner || currentCategory.imageUrl) && (
                <img
                  src={currentCategory.banner || currentCategory.imageUrl}
                  alt={currentCategory.categoryName}
                  className="absolute inset-0 w-full h-full object-cover object-top opacity-85"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-r from-black/45 to-transparent flex flex-col justify-center pl-3">
                <p className="text-white text-sm font-bold tracking-wide">{currentCategory.categoryName}</p>
                <p className="text-white/70 text-[10px] mt-0.5">
                  {currentCategory.productCount ?? products.length} 件好物
                </p>
              </div>
            </div>
          )}

          <div className="px-2.5 mt-2.5 mb-1 flex items-center justify-between">
            <span className="text-[10px] text-[#AAAAAA]">共 {products.length} 件商品</span>
            <div className="flex items-center gap-0.5 text-[10px] text-[#AAAAAA]">
              <div className="w-3 h-3 flex items-center justify-center">
                <i className="ri-sort-desc text-xs"></i>
              </div>
              <span>综合排序</span>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 gap-2 px-2.5 pb-4">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="aspect-[3/4] rounded-lg" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <div className="w-16 h-16 rounded-full bg-[#FFF7E6] flex items-center justify-center mb-4">
                <i className="ri-inbox-line text-3xl text-primary/40"></i>
              </div>
              <p className="text-[#999] text-sm">暂无相关商品</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 px-2.5 pb-4">
              {products.map((product) => (
                <button
                  key={String(product.id)}
                  onClick={() => navigate(`/detail/${product.id}`)}
                  className="bg-white rounded-lg overflow-hidden text-left active:scale-[0.97] transition-transform shadow-[0_1px_4px_rgba(0,0,0,0.06)]"
                >
                  <div className="aspect-square overflow-hidden bg-[#F8F8F8]">
                    <img
                      src={productMainImage(product)}
                      alt={product.name}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="px-2 pt-1.5 pb-2">
                    <p className="text-[#222] text-[11px] font-medium leading-snug line-clamp-2 min-h-[30px]">
                      {product.name}
                    </p>
                    <div className="flex items-baseline gap-1 mt-1.5">
                      <span className="text-primary text-sm font-bold leading-none">¥{product.price}</span>
                      {product.originalPrice && (
                        <span className="text-[#CCCCCC] text-[10px] line-through leading-none">
                          ¥{product.originalPrice}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between mt-1.5">
                      <span className="text-[#BBBBBB] text-[10px]">已售{product.sales ?? 0}</span>
                      <div className="flex items-center gap-0.5">
                        <div className="w-3 h-3 flex items-center justify-center">
                          <i className="ri-star-fill text-[#FFAA00] text-[10px]"></i>
                        </div>
                        <span className="text-[#999] text-[10px]">{product.rating ?? 5}</span>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <TabBar />
    </div>
  );
}

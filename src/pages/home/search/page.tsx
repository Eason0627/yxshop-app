import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import MasonryGrid from '../components/MasonryGrid';
import type { WaterfallItem } from '../../../types/waterfall';
import { getToken, searchApi } from '../../../api';
import type { AppProductVo } from '../../../types/backend';
import type { SearchMetaVo, SearchHotwordVo } from '../../../types/search';
import { pageRecords, toWaterfallItem } from '../../../utils/backendMappers';

type SortType = 'default' | 'sales' | 'price-asc' | 'price-desc';

const LOCAL_HISTORY_KEY = 'searchHistory';

export default function SearchPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const inputRef = useRef<HTMLInputElement>(null);

  const [keyword, setKeyword] = useState(searchParams.get('q') || '');
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [hotwords, setHotwords] = useState<SearchHotwordVo[]>([]);
  const [categoryOptions, setCategoryOptions] = useState<string[]>([]);
  const [products, setProducts] = useState<AppProductVo[]>([]);
  const [loading, setLoading] = useState(false);
  const [sortType, setSortType] = useState<SortType>('default');
  const [showFilter, setShowFilter] = useState(false);

  const [draftPriceMin, setDraftPriceMin] = useState('');
  const [draftPriceMax, setDraftPriceMax] = useState('');
  const [draftCategories, setDraftCategories] = useState<string[]>([]);
  const [draftBrands, setDraftBrands] = useState<string[]>([]);

  const [appliedPriceMin, setAppliedPriceMin] = useState('');
  const [appliedPriceMax, setAppliedPriceMax] = useState('');
  const [appliedCategories, setAppliedCategories] = useState<string[]>([]);
  const [appliedBrands, setAppliedBrands] = useState<string[]>([]);

  const hasActiveFilter =
    appliedPriceMin !== '' ||
    appliedPriceMax !== '' ||
    appliedCategories.length > 0 ||
    appliedBrands.length > 0;

  const brandOptions = useMemo(() => {
    const values = new Set<string>();
    products.forEach((product) => {
      if (product.brandName) values.add(product.brandName);
      else if (product.shopName) values.add(product.shopName);
    });
    return Array.from(values).slice(0, 12);
  }, [products]);

  const suggestKeywords = useMemo(() => hotwords.slice(0, 4).map((item) => item.keyword), [hotwords]);

  useEffect(() => {
    let mounted = true;
    const localHistory = readLocalHistory();
    setSearchHistory(localHistory);

    searchApi.meta()
      .then((meta: SearchMetaVo) => {
        if (!mounted) return;
        setHotwords(meta.hotwords || []);
        setCategoryOptions((meta.categories || []).filter(Boolean));
        if (getToken()) {
          // 服务端历史可能存在旧重复数据，前端再去重一次
          const seen = new Set<string>();
          const nextHistory = (meta.history || [])
            .map((item: any) => item.keyword as string)
            .filter((kw: string) => kw && !seen.has(kw) && seen.add(kw))
            .slice(0, 10);
          setSearchHistory(nextHistory);
          writeLocalHistory(nextHistory);
        }
      })
      .catch(() => undefined);

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q) {
      handleSearch(q);
    }
  }, []);

  const openFilter = () => {
    setDraftPriceMin(appliedPriceMin);
    setDraftPriceMax(appliedPriceMax);
    setDraftCategories([...appliedCategories]);
    setDraftBrands([...appliedBrands]);
    setShowFilter(true);
  };

  const handleSearch = async (searchKeyword: string) => {
    if (!searchKeyword.trim()) return;
    const nextKeyword = searchKeyword.trim();
    setKeyword(nextKeyword);
    const nextHistory = [nextKeyword, ...searchHistory.filter((item) => item !== nextKeyword)].slice(0, 10);
    setSearchHistory(nextHistory);
    writeLocalHistory(nextHistory);
    setLoading(true);
    try {
      const page = await searchApi.products({
        keyword: nextKeyword,
        pageNum: 1,
        pageSize: 40,
        status: 1,
        auditStatus: 'Approved',
      });
      setProducts(pageRecords(page));
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = () => {
    setSearchHistory([]);
    writeLocalHistory([]);
  };

  const toggleDraftCategory = (category: string) => {
    setDraftCategories((prev) =>
      prev.includes(category) ? prev.filter((item) => item !== category) : [...prev, category]
    );
  };

  const toggleDraftBrand = (brand: string) => {
    setDraftBrands((prev) =>
      prev.includes(brand) ? prev.filter((item) => item !== brand) : [...prev, brand]
    );
  };

  const handleApplyFilter = () => {
    setAppliedPriceMin(draftPriceMin);
    setAppliedPriceMax(draftPriceMax);
    setAppliedCategories([...draftCategories]);
    setAppliedBrands([...draftBrands]);
    setShowFilter(false);
  };

  const handleResetFilter = () => {
    setDraftPriceMin('');
    setDraftPriceMax('');
    setDraftCategories([]);
    setDraftBrands([]);
  };

  const searchResults = keyword.trim() ? products : [];

  const filteredResults = searchResults.filter((product) => {
    const min = appliedPriceMin ? parseFloat(appliedPriceMin) : 0;
    const max = appliedPriceMax ? parseFloat(appliedPriceMax) : Infinity;
    if (product.price < min || product.price > max) return false;
    if (appliedCategories.length > 0 && product.categoryName && !appliedCategories.includes(product.categoryName)) {
      return false;
    }
    if (appliedBrands.length > 0) {
      const nameUpper = product.name.toUpperCase();
      const shopUpper = (product.shopName || '').toUpperCase();
      const brandUpper = (product.brandName || '').toUpperCase();
      const matched = appliedBrands.some(
        (item) => nameUpper.includes(item.toUpperCase()) || shopUpper.includes(item.toUpperCase()) || brandUpper.includes(item.toUpperCase())
      );
      if (!matched) return false;
    }
    return true;
  });

  const sortedResults = [...filteredResults].sort((a, b) => {
    switch (sortType) {
      case 'sales':
        return (b.sales || 0) - (a.sales || 0);
      case 'price-asc':
        return a.price - b.price;
      case 'price-desc':
        return b.price - a.price;
      default:
        return 0;
    }
  });

  const waterfallItems: WaterfallItem[] = sortedResults.map(toWaterfallItem);

  return (
    <div className="fixed inset-0 bg-[#F4F6FB] flex flex-col">
      <div className="fixed top-0 left-0 right-0 z-50 flex-shrink-0 bg-white border-b border-[#F0F0F0]">
        <div className="flex items-center gap-2.5 px-3 py-2.5">
          <button onClick={() => navigate(-1)} className="w-8 h-8 flex items-center justify-center active:opacity-70 flex-shrink-0">
            <i className="ri-arrow-left-line text-xl text-[#333]"></i>
          </button>

          <div className="flex-1 relative min-w-0">
            <input
              ref={inputRef}
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch(keyword)}
              placeholder="搜索商品、品牌、店铺"
              className="w-full h-9 pl-9 pr-9 bg-[#F4F6FB] rounded-full text-sm text-[#333] placeholder:text-[#BBBBBB] border border-primary/30 outline-none focus:border-primary"
            />
            <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-base text-primary"></i>
            {keyword && (
              <button onClick={() => setKeyword('')} className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center active:opacity-70">
                <i className="ri-close-circle-fill text-base text-[#CCC]"></i>
              </button>
            )}
          </div>

          <button onClick={() => handleSearch(keyword)} className="h-9 px-4 bg-primary rounded-full text-sm text-white font-semibold active:opacity-80 whitespace-nowrap flex-shrink-0">
            搜索
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide" style={{ paddingTop: '58px', WebkitOverflowScrolling: 'touch' }}>
        {!keyword.trim() && (
          <div className="px-4">
            {searchHistory.length > 0 && (
              <div className="mt-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-semibold text-[#333]">搜索历史</span>
                  <button onClick={clearHistory} className="flex items-center gap-1 active:opacity-70">
                    <i className="ri-delete-bin-line text-sm text-[#BBB]"></i>
                    <span className="text-xs text-[#BBB]">清空</span>
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {searchHistory.map((item, index) => (
                    <button
                      key={`${item}-${index}`}
                      onClick={() => handleSearch(item)}
                      className="px-3 py-1.5 bg-white rounded-full text-xs text-[#555] active:bg-[#FFF7E6] active:text-primary shadow-[0_1px_3px_rgba(0,0,0,0.04)] border border-[#F0F0F0]"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6">
              <div className="flex items-center gap-1.5 mb-3">
                <div className="w-4 h-4 flex items-center justify-center">
                  <i className="ri-fire-fill text-base text-[#FF4D4F]"></i>
                </div>
                <span className="text-sm font-semibold text-[#333]">热门搜索</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {hotwords.map((item, index) => (
                  <button
                    key={item.id}
                    onClick={() => handleSearch(item.keyword)}
                    className={`px-3 py-1.5 rounded-full text-xs active:opacity-80 shadow-[0_1px_3px_rgba(0,0,0,0.04)] ${index < 3 ? 'bg-[#FFF7E6] text-primary border border-primary/10 font-medium' : 'bg-white text-[#555] border border-[#F0F0F0]'}`}
                  >
                    {index < 3 && (
                      <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-sm text-[9px] font-bold text-white mr-1" style={{ backgroundColor: index === 0 ? '#FF4D4F' : index === 1 ? '#FF7A45' : '#FFA940' }}>
                        {index + 1}
                      </span>
                    )}
                    {item.keyword}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 bg-white rounded-xl p-3 shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
              <div className="flex items-center gap-1.5 mb-3">
                <div className="w-4 h-4 flex items-center justify-center">
                  <i className="ri-lightbulb-fill text-base text-[#FAAD14]"></i>
                </div>
                <span className="text-sm font-semibold text-[#333]">猜你想搜</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {suggestKeywords.map((item, index) => (
                  <button key={`${item}-${index}`} onClick={() => handleSearch(item)} className="flex items-center gap-2 px-3 py-2.5 bg-[#F8F9FB] rounded-lg active:bg-[#FFF7E6]">
                    <div className="w-4 h-4 flex items-center justify-center">
                      <i className="ri-search-line text-xs text-[#BBB]"></i>
                    </div>
                    <span className="text-xs text-[#555]">{item}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {keyword.trim() && (
          <>
            <div className="sticky top-0 bg-white border-b border-[#F0F0F0] z-40 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
              <div className="flex items-center h-11">
                <button onClick={() => setSortType('default')} className={`flex-1 flex items-center justify-center gap-1 h-full relative ${sortType === 'default' ? 'text-primary' : 'text-[#666]'}`}>
                  <span className="text-sm font-medium">综合</span>
                  {sortType === 'default' && <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-5 h-[2px] bg-primary rounded-full"></span>}
                </button>

                <button onClick={() => setSortType('sales')} className={`flex-1 flex items-center justify-center gap-1 h-full relative ${sortType === 'sales' ? 'text-primary' : 'text-[#666]'}`}>
                  <span className="text-sm font-medium">销量</span>
                  {sortType === 'sales' && <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-5 h-[2px] bg-primary rounded-full"></span>}
                </button>

                <button onClick={() => setSortType(sortType === 'price-asc' ? 'price-desc' : 'price-asc')} className={`flex-1 flex items-center justify-center gap-1 h-full relative ${sortType.startsWith('price') ? 'text-primary' : 'text-[#666]'}`}>
                  <span className="text-sm font-medium">价格</span>
                  <div className="flex flex-col gap-0">
                    <i className={`ri-arrow-up-s-fill text-[10px] leading-none ${sortType === 'price-asc' ? 'text-primary' : 'text-[#CCC]'}`}></i>
                    <i className={`ri-arrow-down-s-fill text-[10px] leading-none ${sortType === 'price-desc' ? 'text-primary' : 'text-[#CCC]'}`}></i>
                  </div>
                  {sortType.startsWith('price') && <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-5 h-[2px] bg-primary rounded-full"></span>}
                </button>

                <button onClick={openFilter} className={`flex-1 flex items-center justify-center gap-1 h-full relative ${hasActiveFilter ? 'text-primary' : 'text-[#666]'}`}>
                  <span className="text-sm font-medium">筛选</span>
                  <div className="w-3.5 h-3.5 flex items-center justify-center relative">
                    <i className="ri-filter-3-line text-xs"></i>
                    {hasActiveFilter && <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-primary"></span>}
                  </div>
                </button>
              </div>
            </div>

            <div className="px-4 py-2.5 flex items-center gap-2">
              <span className="text-xs text-[#999]">找到 <span className="text-primary font-semibold">{sortedResults.length}</span> 件相关商品</span>
              {hasActiveFilter && (
                <button
                  onClick={() => {
                    setAppliedPriceMin('');
                    setAppliedPriceMax('');
                    setAppliedCategories([]);
                    setAppliedBrands([]);
                  }}
                  className="flex items-center gap-0.5 px-2 py-0.5 bg-[#FFF7E6] rounded-full"
                >
                  <i className="ri-close-line text-[10px] text-primary"></i>
                  <span className="text-[10px] text-primary">清除筛选</span>
                </button>
              )}
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <i className="ri-loader-4-line text-2xl text-primary animate-spin mb-3"></i>
                <p className="text-sm text-[#999]">搜索中...</p>
              </div>
            ) : sortedResults.length > 0 ? (
              <div className="px-3 pb-4">
                <MasonryGrid items={waterfallItems} columnCount={2} gap={10} />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20">
                <div className="w-16 h-16 rounded-full bg-[#FFF7E6] flex items-center justify-center mb-4">
                  <i className="ri-search-line text-3xl text-primary/40"></i>
                </div>
                <p className="text-sm text-[#666] mb-1.5">没有找到相关商品</p>
                <p className="text-xs text-[#BBB]">换个关键词试试吧</p>
              </div>
            )}
          </>
        )}
      </div>

      <div className="fixed inset-0 z-[60] transition-all duration-300" style={{ backgroundColor: showFilter ? 'rgba(0,0,0,0.45)' : 'rgba(0,0,0,0)', pointerEvents: showFilter ? 'auto' : 'none' }} onClick={() => setShowFilter(false)} />

      <div className="fixed top-0 right-0 bottom-0 z-[70] w-[300px] bg-white flex flex-col transition-transform duration-300 ease-out" style={{ transform: showFilter ? 'translateX(0)' : 'translateX(100%)' }}>
        <div className="flex items-center justify-between px-4 py-4 border-b border-[#F0F0F0]">
          <span className="text-base font-semibold text-[#222]">筛选</span>
          <button onClick={() => setShowFilter(false)} className="w-8 h-8 flex items-center justify-center active:opacity-70">
            <i className="ri-close-line text-xl text-[#666]"></i>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-hide px-4 py-4 space-y-6">
          <div>
            <h4 className="text-sm font-semibold text-[#222] mb-3">价格区间</h4>
            <div className="flex items-center gap-2">
              <div className="flex-1 relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[#999]">¥</span>
                <input type="number" placeholder="最低价" value={draftPriceMin} onChange={(e) => setDraftPriceMin(e.target.value)} className="w-full h-9 pl-6 pr-3 bg-[#F8F9FB] rounded-lg text-xs text-[#333] border border-[#EBEBEB] outline-none focus:border-primary/50 appearance-none" />
              </div>
              <div className="w-4 h-[1px] bg-[#DDD] flex-shrink-0"></div>
              <div className="flex-1 relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[#999]">¥</span>
                <input type="number" placeholder="最高价" value={draftPriceMax} onChange={(e) => setDraftPriceMax(e.target.value)} className="w-full h-9 pl-6 pr-3 bg-[#F8F9FB] rounded-lg text-xs text-[#333] border border-[#EBEBEB] outline-none focus:border-primary/50 appearance-none" />
              </div>
            </div>
            <div className="flex gap-2 mt-2.5 flex-wrap">
              {[['0', '100'], ['100', '500'], ['500', '1000'], ['1000', '']].map(([min, max], index) => {
                const label = max ? `¥${min}-${max}` : `¥${min}以上`;
                const active = draftPriceMin === min && draftPriceMax === max;
                return (
                  <button
                    key={index}
                    onClick={() => {
                      setDraftPriceMin(min);
                      setDraftPriceMax(max);
                    }}
                    className={`px-3 py-1 rounded-full text-xs border transition-colors ${active ? 'bg-[#FFF7E6] border-primary text-primary font-medium' : 'bg-[#F8F9FB] border-[#EBEBEB] text-[#666]'}`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-[#222] mb-3">商品分类</h4>
            <div className="flex flex-wrap gap-2">
              {categoryOptions.map((category) => {
                const active = draftCategories.includes(category);
                return (
                  <button key={category} onClick={() => toggleDraftCategory(category)} className={`px-3.5 py-1.5 rounded-full text-xs border transition-colors ${active ? 'bg-[#FFF7E6] border-primary text-primary font-medium' : 'bg-[#F8F9FB] border-[#EBEBEB] text-[#555]'}`}>
                    {active && <i className="ri-check-line mr-1 text-[10px]"></i>}
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-[#222] mb-3">品牌</h4>
            <div className="flex flex-wrap gap-2">
              {brandOptions.map((brand) => {
                const active = draftBrands.includes(brand);
                return (
                  <button key={brand} onClick={() => toggleDraftBrand(brand)} className={`px-3.5 py-1.5 rounded-full text-xs border transition-colors ${active ? 'bg-[#FFF7E6] border-primary text-primary font-medium' : 'bg-[#F8F9FB] border-[#EBEBEB] text-[#555]'}`}>
                    {active && <i className="ri-check-line mr-1 text-[10px]"></i>}
                    {brand}
                  </button>
                );
              })}
              {brandOptions.length === 0 && <span className="text-xs text-[#999]">搜索后可按结果中的品牌筛选</span>}
            </div>
          </div>
        </div>

        <div className="px-4 py-4 border-t border-[#F0F0F0] flex gap-3">
          <button onClick={handleResetFilter} className="flex-1 h-11 bg-[#F4F6FB] text-[#555] text-sm font-medium rounded-xl active:opacity-80 border border-[#E8ECF4]">重置</button>
          <button onClick={handleApplyFilter} className="flex-2 w-[60%] h-11 bg-primary text-white text-sm font-semibold rounded-xl active:opacity-80 shadow-[0_4px_12px_rgba(255,107,0,0.25)]">确定</button>
        </div>
      </div>
    </div>
  );
}

function readLocalHistory() {
  const history = localStorage.getItem(LOCAL_HISTORY_KEY);
  if (!history) return [];
  try {
    const parsed = JSON.parse(history);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

function writeLocalHistory(history: string[]) {
  localStorage.setItem(LOCAL_HISTORY_KEY, JSON.stringify(history));
}

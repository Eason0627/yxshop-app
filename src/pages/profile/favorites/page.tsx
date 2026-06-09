import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFavorites } from '../../../contexts/FavoritesContext';
import SubPageNavbar from '../../../components/feature/SubPageNavbar';

export default function FavoritesPage() {
  const navigate = useNavigate();
  const { favorites, removeFavorite } = useFavorites();
  const [isManaging, setIsManaging] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const handleToggleSelect = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedIds.length === favorites.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(favorites.map(item => String(item.id)));
    }
  };

  const handleDelete = () => {
    selectedIds.forEach(id => removeFavorite(id));
    setSelectedIds([]);
    setIsManaging(false);
    showToast(`已删除${selectedIds.length}个商品`);
  };

  const showToast = (msg: string) => {
    const el = document.createElement('div');
    el.className = 'fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gray-800/90 text-white px-6 py-3 rounded-xl text-sm z-[200]';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1800);
  };

  return (
    <div className="fixed inset-0 bg-[#F7F8FA] flex flex-col">
      <SubPageNavbar
        title="我的收藏"
        rightContent={
          <button
            onClick={() => {
              if (isManaging) {
                setSelectedIds([]);
              }
              setIsManaging(!isManaging);
            }}
            className="text-sm text-[#333] active:opacity-70"
          >
            {isManaging ? '取消' : '管理'}
          </button>
        }
      />

      <div
        className="flex-1 overflow-y-auto scrollbar-hide"
        style={{ paddingTop: '52px', paddingBottom: isManaging ? '72px' : '16px', WebkitOverflowScrolling: 'touch' }}
      >
        {favorites.length === 0 ? (
          <div className="flex flex-col items-center justify-center pt-32">
            <div className="w-20 h-20 flex items-center justify-center mb-4">
              <i className="ri-heart-line text-[64px] text-[#FF6B00]/20"></i>
            </div>
            <p className="text-sm text-gray-400 mb-6">还没有收藏商品哦</p>
            <button
              onClick={() => navigate('/home')}
              className="px-6 py-2.5 bg-[#FF6B00] text-white text-sm rounded-full active:opacity-90"
            >
              去逛逛
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 p-4">
            {favorites.map((item) => {
              const itemId = String(item.id);
              const isSelected = selectedIds.includes(itemId);
              return (
                <div
                  key={item.id}
                  className="bg-white rounded-xl overflow-hidden shadow-sm relative"
                  onClick={() => {
                    if (isManaging) {
                      handleToggleSelect(itemId);
                    } else {
                      navigate(`/detail/${itemId}`);
                    }
                  }}
                >
                  {/* 管理模式选中标记 */}
                  {isManaging && (
                    <div className="absolute top-2 left-2 z-10 w-5 h-5 flex items-center justify-center">
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                          isSelected ? 'bg-[#FF6B00] border-[#FF6B00]' : 'bg-white border-gray-300'
                        }`}
                      >
                        {isSelected && <i className="ri-check-line text-white text-xs"></i>}
                      </div>
                    </div>
                  )}

                  {/* 商品图片 */}
                  <div className="relative w-full aspect-square bg-[#F5F5F5]">
                    <img src={item.mainImage} alt={item.name} className="w-full h-full object-cover object-top" />
                    {item.originalPrice && item.originalPrice > item.price && (
                      <div className="absolute top-2 right-2 bg-[#FF4D4F] text-white text-[10px] px-1.5 py-0.5 rounded">
                        -{Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)}%
                      </div>
                    )}
                  </div>

                  {/* 商品信息 */}
                  <div className="p-3">
                    <h3 className="text-[13px] text-[#333] font-medium mb-2 line-clamp-2 leading-[1.4] h-[36px]">
                      {item.name}
                    </h3>
                    <div className="flex items-center justify-between">
                      <div className="flex items-baseline gap-0.5">
                        <span className="text-[11px] text-[#FF4D4F] font-semibold">¥</span>
                        <span className="text-[16px] font-bold text-[#FF4D4F] leading-none">{item.price.toFixed(2)}</span>
                      </div>
                      {item.sales && (
                        <span className="text-[10px] text-[#999]">{item.sales}+人付款</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 管理模式底部操作栏 */}
      {isManaging && favorites.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#F0F0F0] px-4 py-3 z-40">
          <div className="flex items-center justify-between">
            <button
              onClick={handleSelectAll}
              className="flex items-center gap-2 active:opacity-70"
            >
              <div
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                  selectedIds.length === favorites.length ? 'bg-[#FF6B00] border-[#FF6B00]' : 'bg-white border-gray-300'
                }`}
              >
                {selectedIds.length === favorites.length && <i className="ri-check-line text-white text-xs"></i>}
              </div>
              <span className="text-sm text-[#333]">全选</span>
            </button>
            <button
              onClick={handleDelete}
              disabled={selectedIds.length === 0}
              className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
                selectedIds.length > 0
                  ? 'bg-[#FF6B00] text-white active:opacity-90'
                  : 'bg-gray-100 text-gray-400'
              }`}
            >
              删除 {selectedIds.length > 0 && `(${selectedIds.length})`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

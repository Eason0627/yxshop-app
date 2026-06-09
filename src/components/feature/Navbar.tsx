
import { useNavigate } from 'react-router-dom';
import { ReactNode } from 'react';

interface NavbarProps {
  title?: string;
  showBack?: boolean;
  showSearch?: boolean;
  showMessage?: boolean;
  variant?: 'default' | 'blue';
  rightContent?: ReactNode;
  /**
   * sticky=true：用于一级页面（TabSwipeContainer 内），
   * 使用普通流布局（flex-shrink-0），不会与其他 tab 页的导航叠加。
   * sticky=false（默认）：fixed 定位，用于二级页面。
   */
  sticky?: boolean;
}

export default function Navbar({
  title = '',
  showBack = false,
  showSearch = true,
  showMessage = true,
  variant = 'default',
  rightContent,
  sticky = false,
}: NavbarProps) {
  const navigate = useNavigate();
  const isBlue = variant === 'blue';

  if (sticky) {
    // 一级页面：普通流布局，不 fixed，不会跨页面叠加
    return (
      <div
        className="w-full flex-shrink-0 z-10 relative"
        style={
          isBlue
            ? { background: 'linear-gradient(135deg, #165DFF 0%, #3B82F6 100%)' }
            : { background: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(10px)' }
        }
      >
        <div className="flex items-center h-[50px] px-4">
          {showBack && (
            <button
              onClick={() => navigate(-1)}
              className="w-8 h-8 flex items-center justify-center active:opacity-70 mr-2 flex-shrink-0"
            >
              <i className={`ri-arrow-left-line text-xl ${isBlue ? 'text-white' : 'text-[#333]'}`} />
            </button>
          )}

          {showBack && title ? (
            <div className="flex-1 flex items-center justify-center">
              <h2 className={`text-base font-medium ${isBlue ? 'text-white' : 'text-[#333]'}`}>{title}</h2>
            </div>
          ) : !showBack && showSearch ? (
            <button
              onClick={() => navigate('/search')}
              className={`flex-1 flex items-center gap-2 h-[36px] rounded-full px-4 active:opacity-80 ${
                isBlue ? 'bg-white/20 backdrop-blur-sm border border-white/25' : 'bg-[#F7F8FA] shadow-sm'
              }`}
            >
              <div className="w-4 h-4 flex items-center justify-center flex-shrink-0">
                <i className={`ri-search-line text-base ${isBlue ? 'text-white/70' : 'text-[#999]'}`} />
              </div>
              <span className={`text-sm ${isBlue ? 'text-white/60' : 'text-[#BBBBBB]'}`}>搜索商品、品牌、店铺</span>
            </button>
          ) : !showBack && title ? (
            <h1 className={`text-base font-semibold ${isBlue ? 'text-white' : 'text-[#333]'}`}>{title}</h1>
          ) : null}

          {rightContent ? (
            <div className="ml-3 flex-shrink-0">{rightContent}</div>
          ) : !showBack && showMessage ? (
            <button
              onClick={() => navigate('/messages')}
              className="w-8 h-8 flex items-center justify-center active:opacity-70 relative ml-3 flex-shrink-0"
            >
              <i className={`ri-message-3-line text-[22px] ${isBlue ? 'text-white' : 'text-[#333]'}`} />
              <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-[#FF4D4F] rounded-full border border-white" />
            </button>
          ) : null}
        </div>
      </div>
    );
  }

  // 二级页面：fixed 定位
  return (
    <div
      className="fixed top-0 left-0 right-0 z-50"
      style={isBlue ? { background: 'linear-gradient(135deg, #165DFF 0%, #3B82F6 100%)' } : undefined}
    >
      {!isBlue && <div className="absolute inset-0 bg-white/95 backdrop-blur-sm" />}
      <div className="relative flex items-center h-[50px] px-4">
        {showBack && (
          <button
            onClick={() => navigate(-1)}
            className="w-8 h-8 flex items-center justify-center active:opacity-70 mr-2 flex-shrink-0"
          >
            <i className={`ri-arrow-left-line text-xl ${isBlue ? 'text-white' : 'text-[#333]'}`} />
          </button>
        )}

        {showBack && title ? (
          <div className="flex-1 flex items-center justify-center">
            <h2 className={`text-base font-medium ${isBlue ? 'text-white' : 'text-[#333]'}`}>{title}</h2>
          </div>
        ) : !showBack && showSearch ? (
          <button
            onClick={() => navigate('/search')}
            className={`flex-1 flex items-center gap-2 h-[36px] rounded-full px-4 active:opacity-80 ${
              isBlue ? 'bg-white/20 backdrop-blur-sm border border-white/25' : 'bg-[#F7F8FA] shadow-sm'
            }`}
          >
            <div className="w-4 h-4 flex items-center justify-center flex-shrink-0">
              <i className={`ri-search-line text-base ${isBlue ? 'text-white/70' : 'text-[#999]'}`} />
            </div>
            <span className={`text-sm ${isBlue ? 'text-white/60' : 'text-[#BBBBBB]'}`}>搜索商品、品牌、店铺</span>
          </button>
        ) : !showBack && title ? (
          <h1 className={`text-base font-semibold ${isBlue ? 'text-white' : 'text-[#333]'}`}>{title}</h1>
        ) : null}

        {rightContent ? (
          <div className="ml-3 flex-shrink-0">{rightContent}</div>
        ) : !showBack && showMessage ? (
          <button
            onClick={() => navigate('/messages')}
            className="w-8 h-8 flex items-center justify-center active:opacity-70 relative ml-3 flex-shrink-0"
          >
            <i className={`ri-message-3-line text-[22px] ${isBlue ? 'text-white' : 'text-[#333]'}`} />
            <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-[#FF4D4F] rounded-full border border-white" />
          </button>
        ) : null}
      </div>
    </div>
  );
}

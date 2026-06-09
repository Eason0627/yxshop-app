import { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

interface SubPageNavbarProps {
  title: string;
  onBack?: () => void;
  rightContent?: ReactNode;
  showBack?: boolean;
}

export default function SubPageNavbar({ 
  title, 
  onBack, 
  rightContent,
  showBack = true 
}: SubPageNavbarProps) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  return (
    <div
      className="fixed top-0 left-0 right-0 z-50 w-full bg-white flex items-center justify-between px-4 sub-page-navbar"
      style={{
        height: '52px',
        boxShadow: '0 1px 0 0 #F0F0F0',
      }}
    >
      {/* 左侧返回按钮 */}
      {showBack && (
        <button
          onClick={handleBack}
          className="w-8 h-8 flex items-center justify-center active:opacity-60 flex-shrink-0"
        >
          <i className="ri-arrow-left-line text-[20px] text-[#1A1A1A] pointer-events-none"></i>
        </button>
      )}

      {/* 标题 */}
      <h1 
        className="font-semibold text-[#1A1A1A] truncate"
        style={{ 
          fontSize: '16px',
          flex: 1,
          textAlign: showBack ? 'center' : 'left',
        }}
      >
        {title}
      </h1>

      {/* 右侧内容 */}
      <div className="flex-shrink-0 w-8 flex items-center justify-end">
        {rightContent}
      </div>
    </div>
  );
}

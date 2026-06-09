
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

interface ShareSheetProps {
  visible: boolean;
  onClose: () => void;
}

const SHARE_CHANNELS = [
  { icon: 'ri-wechat-fill', label: '微信好友', color: '#07C160', bg: '#E8F8EE' },
  { icon: 'ri-wechat-2-fill', label: '朋友圈', color: '#07C160', bg: '#E8F8EE' },
  { icon: 'ri-qq-fill', label: 'QQ', color: '#1677FF', bg: '#E6F0FF' },
  { icon: 'ri-weibo-fill', label: '微博', color: '#E6162D', bg: '#FDEAEC' },
  { icon: 'ri-links-line', label: '复制链接', color: '#FF6B35', bg: '#FFF0EB' },
  { icon: 'ri-more-fill', label: '更多', color: '#666', bg: '#F5F5F5' },
];

interface ToastState {
  visible: boolean;
  message: string;
}

interface PageRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export default function ShareSheet({ visible, onClose }: ShareSheetProps) {
  const [toast, setToast] = useState<ToastState>({ visible: false, message: '' });
  const [pageRect, setPageRect] = useState<PageRect>({
    left: 0,
    top: 0,
    width: window.innerWidth,
    height: window.innerHeight,
  });

  useEffect(() => {
    if (!visible) return;

    const pageEl = document.querySelector('[data-primary-page="home"]') as HTMLElement | null;
    if (!pageEl) return;

    const updateRect = () => {
      const rect = pageEl.getBoundingClientRect();
      setPageRect({
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      });
    };

    updateRect();
    const observer = new ResizeObserver(updateRect);
    observer.observe(pageEl);
    window.addEventListener('resize', updateRect);
    window.addEventListener('scroll', updateRect, true);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateRect);
      window.removeEventListener('scroll', updateRect, true);
    };
  }, [visible]);

  /** Show a temporary toast message */
  const showToast = (msg: string) => {
    setToast({ visible: true, message: msg });
    // Hide the toast after a short delay
    setTimeout(() => setToast({ visible: false, message: '' }), 1800);
  };

  /** Handle the share action for a specific channel */
  const handleShare = (label: string) => {
    try {
      if (label === '复制链接') {
        // In a real app you would copy to clipboard here
        showToast('链接已复制');
      } else {
        showToast(`已分享到${label}`);
      }
    } catch (error) {
      console.error('Share error:', error);
      showToast('分享失败，请重试');
    } finally {
      // Close the sheet shortly after the toast appears
      setTimeout(() => onClose(), 300);
    }
  };

  // If the component is not visible, render nothing
  if (!visible) return null;

  return createPortal(
    <>
      {/* 遮罩 */}
      <div
        className="fixed bg-black/40 z-40"
        style={{
          left: pageRect.left,
          top: pageRect.top,
          width: pageRect.width,
          height: window.innerHeight - pageRect.top,
          backdropFilter: 'blur(2px)',
        }}
        onClick={onClose}
        aria-label="close share sheet"
      />

      {/* 面板 */}
      <div
        className="fixed z-50 bg-white rounded-t-2xl pb-safe"
        style={{
          left: pageRect.left,
          bottom: 0,
          width: pageRect.width,
          animation: 'slideUp 0.25s cubic-bezier(0.32, 0.72, 0, 1)',
        }}
      >
        <div className="w-10 h-1 bg-[#E0E0E0] rounded-full mx-auto mt-3 mb-4" />
        <p className="text-center text-sm font-medium text-[#333] mb-4">分享给朋友</p>

        {/* 分享渠道 */}
        <div className="flex justify-around px-4 mb-6">
          {SHARE_CHANNELS.map((ch) => (
            <button
              key={ch.label}
              onClick={() => handleShare(ch.label)}
              className="flex flex-col items-center gap-1.5 active:opacity-60 transition-opacity"
            >
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center"
                style={{ backgroundColor: ch.bg }}
              >
                <i className={`${ch.icon} text-xl`} style={{ color: ch.color }} />
              </div>
              <span className="text-[10px] text-[#666]">{ch.label}</span>
            </button>
          ))}
        </div>

        {/* 取消按钮 */}
        <div className="mx-4 mb-6">
          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-[#F5F5F5] text-sm text-[#333] font-medium active:bg-[#EBEBEB] transition-colors"
          >
            取消
          </button>
        </div>
      </div>

      {/* Toast */}
      {toast.visible && (
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[60] bg-black/70 text-white text-sm px-5 py-2.5 rounded-xl pointer-events-none">
          {toast.message}
        </div>
      )}

      {/* Inline styles for animation */}
      <style>{`
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
      `}</style>
    </>,
    document.body
  );
}

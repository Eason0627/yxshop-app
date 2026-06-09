import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import SubPageNavbar from '../../../components/feature/SubPageNavbar';

function getCacheSize() {
  try {
    let bytes = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i) || '';
      bytes += (localStorage.getItem(key) || '').length * 2;
    }
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i) || '';
      bytes += (sessionStorage.getItem(key) || '').length * 2;
    }
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  } catch {
    return '—';
  }
}

export default function SettingsPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [showClearDialog, setShowClearDialog]   = useState(false);
  const [showClearToast, setShowClearToast]     = useState(false);
  const [showAbout, setShowAbout]               = useState(false);
  const [cacheSize, setCacheSize]               = useState(() => getCacheSize());
  const [notifyEnabled, setNotifyEnabled]       = useState(
    () => localStorage.getItem('setting_notify') !== 'false',
  );

  useEffect(() => {
    setCacheSize(getCacheSize());
  }, []);

  // ── Handlers ─────────────────────────────────────────────────────
  const handleClearCache = () => {
    try {
      const token = localStorage.getItem('token');
      const keys: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k !== 'token') keys.push(k);
      }
      keys.forEach(k => localStorage.removeItem(k));
      sessionStorage.clear();
      if (token) localStorage.setItem('token', token);
    } catch { /* ignore */ }
    setShowClearDialog(false);
    setCacheSize('0 B');
    setShowClearToast(true);
    setTimeout(() => setShowClearToast(false), 2000);
  };

  const handleNotifyToggle = () => {
    const next = !notifyEnabled;
    setNotifyEnabled(next);
    localStorage.setItem('setting_notify', String(next));
  };

  // ── Setting groups ────────────────────────────────────────────────
  const settingGroups = [
    {
      items: [
        {
          icon: 'ri-user-line',
          label: t('profile_info'),
          path: '/profile/info',
          color: '#FF6B00',
          bg: '#FFF3E8',
        },
        {
          icon: 'ri-map-pin-line',
          label: t('delivery_address'),
          path: '/address',
          color: '#FF6B00',
          bg: '#FFF3E8',
        },
        {
          icon: 'ri-shield-check-line',
          label: t('account_security'),
          desc: t('bind_change_pwd'),
          path: '/settings/security',
          color: '#00B96B',
          bg: '#E8FAF2',
        },
      ],
    },
    {
      items: [
        {
          icon: 'ri-notification-3-line',
          label: t('notifications'),
          desc: notifyEnabled ? t('notify_enabled') : t('notify_disabled'),
          color: '#FF7A45',
          bg: '#FFF3E8',
          action: 'notify',
          toggle: notifyEnabled,
        },
      ],
    },
    {
      items: [
        {
          icon: 'ri-delete-bin-line',
          label: t('clear_cache'),
          desc: cacheSize,
          color: '#FF4D4F',
          bg: '#FFF1F0',
          action: 'clear',
        },
        {
          icon: 'ri-information-line',
          label: t('about_us'),
          desc: 'v1.0.0',
          color: '#8C8C8C',
          bg: '#F5F5F5',
          action: 'about',
        },
      ],
    },
  ];

  const handleItemClick = (item: any) => {
    if (item.path)                      navigate(item.path);
    else if (item.action === 'clear')   setShowClearDialog(true);
    else if (item.action === 'notify')  handleNotifyToggle();
    else if (item.action === 'about')   setShowAbout(true);
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] pb-8">
      <SubPageNavbar title={t('settings')} />

      <div style={{ paddingTop: '52px' }}>
        {settingGroups.map((group, gIdx) => (
          <div
            key={gIdx}
            className="mx-4 mt-3 bg-white rounded-lg overflow-hidden"
            style={{ boxShadow: '0 1px 8px rgba(0,0,0,0.04)' }}
          >
            {group.items.map((item: any, idx) => (
              <button
                key={idx}
                onClick={() => handleItemClick(item)}
                className={`w-full flex items-center gap-3 px-4 py-3.5 active:bg-[#F7F8FA] transition-colors ${
                  idx < group.items.length - 1 ? 'border-b border-[#F5F5F5]' : ''
                }`}
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: item.bg }}
                >
                  <i className={`${item.icon} text-base`} style={{ color: item.color }} />
                </div>
                <span className="flex-1 text-left text-[14px] text-[#1A1A1A]">{item.label}</span>

                {'toggle' in item ? (
                  /* Toggle switch */
                  <div
                    className={`w-10 h-5 rounded-full transition-colors flex-shrink-0 relative ${item.toggle ? 'bg-[#FF6B00]' : 'bg-[#D9D9D9]'}`}
                    style={{ minWidth: 40 }}
                  >
                    <div
                      className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${item.toggle ? 'translate-x-5' : 'translate-x-0.5'}`}
                    />
                  </div>
                ) : (
                  /* Arrow row */
                  <>
                    {item.desc && <span className="text-[12px] text-[#999] mr-1">{item.desc}</span>}
                    <i className="ri-arrow-right-s-line text-base text-[#C8C8C8]" />
                  </>
                )}
              </button>
            ))}
          </div>
        ))}

        <div className="flex flex-col items-center mt-8 gap-1">
          <span className="text-[12px] text-[#BFBFBF]">{t('app_version')}</span>
          <span className="text-[11px] text-[#D9D9D9]">{t('already_latest')}</span>
        </div>
      </div>

      {/* ── 清除缓存确认弹窗 ── */}
      {showClearDialog && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
          <div className="bg-white rounded-lg mx-8 px-6 pt-6 pb-5 w-[280px]">
            <h3 className="text-[16px] font-semibold text-[#1A1A1A] text-center mb-2">
              {t('clear_cache_confirm_title')}
            </h3>
            <p className="text-[13px] text-[#999] text-center mb-5">
              {t('clear_cache_confirm_body', { size: cacheSize })}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowClearDialog(false)}
                className="flex-1 py-2.5 bg-[#F5F5F5] text-[#666] text-[14px] rounded-lg active:bg-[#EBEBEB]"
              >
                {t('cancel')}
              </button>
              <button
                onClick={handleClearCache}
                className="flex-1 py-2.5 bg-[#FF6B00] text-white text-[14px] font-medium rounded-lg active:opacity-90"
              >
                {t('confirm')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── 关于我们 ── */}
      {showAbout && (
        <div
          className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center"
          onClick={() => setShowAbout(false)}
        >
          <div
            className="bg-white rounded-2xl mx-8 px-6 py-8 w-[280px] text-center"
            onClick={e => e.stopPropagation()}
          >
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FF6B00] to-[#FF8A3D] flex items-center justify-center mx-auto mb-4">
              <i className="ri-shopping-bag-3-line text-2xl text-white" />
            </div>
            <h3 className="text-[17px] font-bold text-[#1A1A1A] mb-1">{t('app_name')}</h3>
            <p className="text-[12px] text-[#999] mb-1">v1.0.0</p>
            <p className="text-[12px] text-[#BBB] mt-3 leading-relaxed whitespace-pre-line">
              {t('app_slogan')}
            </p>
            <button
              onClick={() => setShowAbout(false)}
              className="mt-6 w-full py-2.5 bg-[#F5F5F5] text-[#666] text-[14px] rounded-xl active:bg-[#EBEBEB]"
            >
              {t('close')}
            </button>
          </div>
        </div>
      )}

      {/* ── Toast ── */}
      {showClearToast && (
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[100] bg-[#1A1A1A]/80 text-white text-[13px] px-5 py-2.5 rounded-lg flex items-center gap-2">
          <i className="ri-checkbox-circle-line" />
          {t('cache_cleared')}
        </div>
      )}
    </div>
  );
}

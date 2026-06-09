import React, { useState, useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { authApi, userApi } from '../../api';
import type { AppProductVo, TargetVo, UserCenterVo } from '../../types/backend';
import { productMainImage } from '../../utils/backendMappers';

interface MenuItem {
  icon: string;
  label: string;
  path: string;
  badge?: number;
  color: string;
  bg: string;
}

interface FootprintItem {
  id: string;
  name: string;
  price: number;
  image: string;
}

interface PageRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

type OrderCountKey = 'pendingPayCount' | 'pendingShipCount' | 'pendingReceiveCount' | 'pendingReviewCount';

const menuItems: MenuItem[] = [
  { icon: 'ri-map-pin-line', label: '收货地址', path: '/address', color: '#FF6B00', bg: '#FFF4E6' },
  { icon: 'ri-customer-service-line', label: '在线客服', path: '/service', color: '#00B96B', bg: '#E8FAF2' },
  { icon: 'ri-feedback-line', label: '用户反馈', path: '/feedback', color: '#165DFF', bg: '#EEF3FF' },
  { icon: 'ri-settings-line', label: '设置', path: '/settings', color: '#8B5CF6', bg: '#F3EEFF' },
];

const baseOrderItems: Array<{ icon: string; label: string; countKey: OrderCountKey; color: string; status: string }> = [
  { icon: 'ri-wallet-3-line', label: '待付款', countKey: 'pendingPayCount', color: '#FF7A45', status: 'pending_pay' },
  { icon: 'ri-truck-line', label: '待发货', countKey: 'pendingShipCount', color: '#FF6B00', status: 'pending_ship' },
  { icon: 'ri-inbox-unarchive-line', label: '待收货', countKey: 'pendingReceiveCount', color: '#00B96B', status: 'pending_receive' },
  { icon: 'ri-star-smile-line', label: '待评价', countKey: 'pendingReviewCount', color: '#FAAD14', status: 'pending_review' },
];

function parseFootprint(item: TargetVo): FootprintItem | null {
  if (!item.targetSnapshot) return null;
  try {
    const product = JSON.parse(item.targetSnapshot) as Partial<AppProductVo>;
    return {
      id: String(item.targetId),
      name: product.name || '',
      price: Number(product.price || 0),
      image: productMainImage(product as AppProductVo),
    };
  } catch {
    return null;
  }
}

function usePrimaryPageRect(selector: string, enabled = true) {
  const [pageRect, setPageRect] = useState<PageRect>({
    left: 0,
    top: 0,
    width: window.innerWidth,
    height: window.innerHeight,
  });

  useEffect(() => {
    if (!enabled) return;                // 禁用时不注册任何监听，避免意外重渲染
    const pageEl = document.querySelector(selector) as HTMLElement | null;
    if (!pageEl) return;

    const updateRect = () => {
      const rect = pageEl.getBoundingClientRect();
      // 只有值真正变化时才 setState，避免每次 scroll/resize 都触发不必要的重渲染
      setPageRect(prev => {
        if (
          prev.left === rect.left &&
          prev.top === rect.top &&
          prev.width === rect.width &&
          prev.height === rect.height
        ) return prev;
        return { left: rect.left, top: rect.top, width: rect.width, height: rect.height };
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
  }, [selector, enabled]);

  return pageRect;
}

function PrimaryPageSheet({
  pageRect,
  maskClassName,
  children,
}: {
  pageRect: PageRect;
  maskClassName: string;
  children: ReactNode;
}) {
  return createPortal(
    <div
      className={`fixed z-50 flex items-end ${maskClassName}`}
      style={{
        left: pageRect.left,
        top: pageRect.top,
        width: pageRect.width,
        height: window.innerHeight - pageRect.top,
      }}
    >
      {children}
    </div>,
    document.body
  );
}

// ── 登录弹窗子组件（必须定义在 LoginModal 外部，避免每次渲染产生新的组件类型导致输入框失焦） ──

function InputRow({ icon, children }: { icon: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center bg-[#F7F8FA] rounded-xl px-4 h-[50px] gap-3">
      <i className={`${icon} text-[#C0C0C0] text-[17px] flex-shrink-0`}></i>
      {children}
    </div>
  );
}

function PwdInput({ value, onChange, placeholder, show, onToggle, onEnter }: {
  value: string; onChange: (v: string) => void; placeholder: string;
  show: boolean; onToggle: () => void; onEnter?: () => void;
}) {
  return (
    <InputRow icon="ri-lock-line">
      <input
        type={show ? 'text' : 'password'}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        onKeyDown={e => e.key === 'Enter' && onEnter?.()}
        className="flex-1 bg-transparent text-[14px] text-[#1A1A1A] outline-none border-none placeholder:text-[#C0C0C0]"
      />
      <button onClick={onToggle} type="button" className="flex-shrink-0">
        <i className={`${show ? 'ri-eye-line' : 'ri-eye-off-line'} text-[#C0C0C0] text-[17px]`}></i>
      </button>
    </InputRow>
  );
}

function PhoneRow({ phone, setPhone }: { phone: string; setPhone: (v: string) => void }) {
  return (
    <div className="flex items-center bg-[#F7F8FA] rounded-xl px-4 h-[50px] gap-3">
      <span className="text-[13px] text-[#666] flex-shrink-0">+86</span>
      <div className="w-px h-4 bg-[#E0E0E0] flex-shrink-0" />
      <input
        type="tel" value={phone}
        onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 11))}
        placeholder="请输入手机号"
        className="flex-1 bg-transparent text-[14px] text-[#1A1A1A] outline-none border-none placeholder:text-[#C0C0C0]"
      />
    </div>
  );
}

function CodeRow({ code, setCode, phone, countdown, sendingCode, onSend }: {
  code: string; setCode: (v: string) => void;
  phone: string; countdown: number; sendingCode: boolean;
  onSend: () => void;
}) {
  return (
    <div className="flex items-center bg-[#F7F8FA] rounded-xl px-4 h-[50px] gap-3">
      <input
        type="text" value={code}
        onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
        placeholder="请输入验证码"
        className="flex-1 bg-transparent text-[14px] text-[#1A1A1A] outline-none border-none placeholder:text-[#C0C0C0]"
      />
      <button
        onClick={onSend}
        disabled={phone.length < 11 || countdown > 0 || sendingCode}
        className="flex-shrink-0 text-[13px] font-medium disabled:text-[#C0C0C0]"
        style={{ color: phone.length >= 11 && countdown === 0 ? '#FF6B00' : undefined }}
      >
        {sendingCode ? '发送中…' : countdown > 0 ? `${countdown}s` : '获取验证码'}
      </button>
    </div>
  );
}

// 登录弹窗组件
// 注意：直接用 createPortal + fixed inset-0，不依赖 PrimaryPageSheet/pageRect，
// 避免 window.innerHeight 在每次渲染时被读取导致 layout 变化、输入框失焦。
// 所有 input 完全内联，不使用任何子组件包装，彻底规避 React children 协调问题。
function LoginModal({ onClose }: { onClose: () => void }) {
  const { login } = useAuth();
  type Mode = 'password' | 'code' | 'register';
  const [mode, setMode] = useState<Mode>('password');

  const [phone, setPhone]         = useState('');
  const [code, setCode]           = useState('');
  const [countdown, setCountdown] = useState(0);
  const [sendingCode, setSendingCode] = useState(false);

  const [account, setAccount]   = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd]   = useState(false);

  const [regPwd, setRegPwd]               = useState('');
  const [regPwdConfirm, setRegPwdConfirm] = useState('');
  const [showRegPwd, setShowRegPwd]       = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const switchMode = (m: Mode) => { setMode(m); setError(''); };

  const handleSendCode = async (scene: string) => {
    if (phone.length < 11 || countdown > 0) return;
    setSendingCode(true);
    try {
      await authApi.sendCode({ account: phone, scene });
      setCountdown(60);
      const timer = setInterval(() => {
        setCountdown(prev => { if (prev <= 1) { clearInterval(timer); return 0; } return prev - 1; });
      }, 1000);
    } catch { setError('验证码发送失败，请稍后重试'); }
    setSendingCode(false);
  };

  const handlePasswordLogin = async () => {
    if (!account.trim() || !password) return;
    setError(''); setLoading(true);
    try { await login(account.trim(), password); onClose(); }
    catch (e) { setError((e as Error)?.message || '账号或密码错误'); }
    finally { setLoading(false); }
  };

  const handleCodeLogin = async () => {
    if (!phone || !code) return;
    setError(''); setLoading(true);
    try { await login(phone, undefined, code); onClose(); }
    catch (e) { setError((e as Error)?.message || '验证码错误或已过期'); }
    finally { setLoading(false); }
  };

  const handleRegister = async () => {
    if (!phone || phone.length < 11) { setError('请输入正确的手机号'); return; }
    if (!code)   { setError('请输入验证码'); return; }
    if (!regPwd) { setError('请设置登录密码'); return; }
    if (regPwd.length < 6) { setError('密码至少6位'); return; }
    if (regPwd !== regPwdConfirm) { setError('两次密码不一致'); return; }
    setError(''); setLoading(true);
    try {
      await authApi.register({ phone, code, password: regPwd, scene: 'register' });
      await login(phone, regPwd);
      onClose();
    } catch (e) { setError((e as Error)?.message || '注册失败，请稍后重试'); }
    finally { setLoading(false); }
  };

  const isReg = mode === 'register';

  // 共用样式常量（不是组件，不会引起 remount）
  const inputCls = 'flex-1 bg-transparent text-[14px] text-[#1A1A1A] outline-none border-none placeholder:text-[#C0C0C0]';
  const rowCls   = 'flex items-center bg-[#F7F8FA] rounded-xl px-4 h-[50px] gap-3';
  const iconCls  = 'text-[#C0C0C0] text-[17px] flex-shrink-0';

  return createPortal(
    /* 固定全屏遮罩，尺寸永远不变，不依赖任何动态值 */
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end">
      <div
        className="bg-white w-full rounded-t-3xl px-5 pt-6 relative animate-slide-up"
        style={{ paddingBottom: 'max(28px, env(safe-area-inset-bottom, 28px))' }}
      >
        <div className="w-10 h-1 bg-[#E8E8E8] rounded-full mx-auto mb-5" />

        {/* Logo & 标题 */}
        <div className="flex flex-col items-center mb-5">
          <img src="/logo.png" alt="壹心商城" className="w-[72px] h-[72px] object-contain mb-2" />
          <span className="text-[24px] font-bold tracking-wide" style={{ color: '#FF6B00' }}>壹心商城</span>
          <span className="text-[11px] text-[#999] mt-1 mb-2 tracking-widest">— 壹心优选 · 品质生活 —</span>
          <h2 className="text-[17px] font-bold text-[#1A1A1A]">
            {isReg ? '创建账号' : '登录账号'}
          </h2>
        </div>

        {/* 登录 Tab */}
        {!isReg && (
          <div className="flex bg-[#F7F8FA] rounded-xl p-1 mb-5">
            {(['password', 'code'] as const).map(m => (
              <button key={m} onClick={() => switchMode(m)}
                className={`flex-1 h-9 rounded-lg text-[13px] font-medium transition-all ${
                  mode === m ? 'bg-white text-[#FF6B00] shadow-sm' : 'text-[#999]'
                }`}
              >
                {m === 'password' ? '账号密码' : '手机验证码'}
              </button>
            ))}
          </div>
        )}

        {/* ── 账号密码登录 ── */}
        {mode === 'password' && (
          <div className="space-y-3 mb-5">
            {/* 账号输入框 — 完全内联，无任何子组件包装 */}
            <div className={rowCls}>
              <i className={`ri-user-line ${iconCls}`} />
              <input
                type="text" value={account}
                onChange={e => setAccount(e.target.value)}
                placeholder="手机号 / 邮箱"
                autoComplete="off"
                className={inputCls}
              />
            </div>
            {/* 密码输入框 */}
            <div className={rowCls}>
              <i className={`ri-lock-line ${iconCls}`} />
              <input
                type={showPwd ? 'text' : 'password'} value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="请输入密码"
                onKeyDown={e => e.key === 'Enter' && handlePasswordLogin()}
                className={inputCls}
              />
              <button type="button" onClick={() => setShowPwd(v => !v)} className="flex-shrink-0">
                <i className={`${showPwd ? 'ri-eye-line' : 'ri-eye-off-line'} ${iconCls}`} />
              </button>
            </div>
          </div>
        )}

        {/* ── 验证码登录 ── */}
        {mode === 'code' && (
          <div className="space-y-3 mb-5">
            {/* 手机号 */}
            <div className={rowCls}>
              <span className="text-[13px] text-[#666] flex-shrink-0">+86</span>
              <div className="w-px h-4 bg-[#E0E0E0] flex-shrink-0" />
              <input
                type="tel" value={phone}
                onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 11))}
                placeholder="请输入手机号"
                className={inputCls}
              />
            </div>
            {/* 验证码 */}
            <div className={rowCls}>
              <input
                type="text" value={code}
                onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="请输入验证码"
                className={inputCls}
              />
              <button
                onClick={() => handleSendCode('login')}
                disabled={phone.length < 11 || countdown > 0 || sendingCode}
                className="flex-shrink-0 text-[13px] font-medium disabled:text-[#C0C0C0]"
                style={{ color: phone.length >= 11 && countdown === 0 ? '#FF6B00' : undefined }}
              >
                {sendingCode ? '发送中…' : countdown > 0 ? `${countdown}s` : '获取验证码'}
              </button>
            </div>
            <p className="text-[11px] text-[#BBB] px-1">未注册手机号验证后自动创建账号</p>
          </div>
        )}

        {/* ── 注册 ── */}
        {isReg && (
          <div className="space-y-3 mb-5">
            {/* 手机号 */}
            <div className={rowCls}>
              <span className="text-[13px] text-[#666] flex-shrink-0">+86</span>
              <div className="w-px h-4 bg-[#E0E0E0] flex-shrink-0" />
              <input
                type="tel" value={phone}
                onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 11))}
                placeholder="请输入手机号"
                className={inputCls}
              />
            </div>
            {/* 验证码 */}
            <div className={rowCls}>
              <input
                type="text" value={code}
                onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="请输入验证码"
                className={inputCls}
              />
              <button
                onClick={() => handleSendCode('register')}
                disabled={phone.length < 11 || countdown > 0 || sendingCode}
                className="flex-shrink-0 text-[13px] font-medium disabled:text-[#C0C0C0]"
                style={{ color: phone.length >= 11 && countdown === 0 ? '#FF6B00' : undefined }}
              >
                {sendingCode ? '发送中…' : countdown > 0 ? `${countdown}s` : '获取验证码'}
              </button>
            </div>
            {/* 设置密码 */}
            <div className={rowCls}>
              <i className={`ri-lock-line ${iconCls}`} />
              <input
                type={showRegPwd ? 'text' : 'password'} value={regPwd}
                onChange={e => setRegPwd(e.target.value)}
                placeholder="设置登录密码（至少6位）"
                className={inputCls}
              />
              <button type="button" onClick={() => setShowRegPwd(v => !v)} className="flex-shrink-0">
                <i className={`${showRegPwd ? 'ri-eye-line' : 'ri-eye-off-line'} ${iconCls}`} />
              </button>
            </div>
            {/* 确认密码 */}
            <div className={rowCls}>
              <i className={`ri-lock-line ${iconCls}`} />
              <input
                type={showRegPwd ? 'text' : 'password'} value={regPwdConfirm}
                onChange={e => setRegPwdConfirm(e.target.value)}
                placeholder="确认密码"
                onKeyDown={e => e.key === 'Enter' && handleRegister()}
                className={inputCls}
              />
            </div>
          </div>
        )}

        {/* 错误提示 */}
        {error && (
          <p className="text-[12px] text-[#FF4D4F] bg-[#FFF1F0] rounded-xl px-3 py-2 mb-3 text-center">
            {error}
          </p>
        )}

        {/* 主按钮 */}
        <button
          onClick={mode === 'password' ? handlePasswordLogin : mode === 'code' ? handleCodeLogin : handleRegister}
          disabled={loading || (
            mode === 'password' ? !account || !password
            : mode === 'code'   ? !phone || !code
            : !phone || !code || !regPwd || !regPwdConfirm
          )}
          className="w-full h-[50px] rounded-2xl text-[15px] font-semibold text-white transition-opacity disabled:opacity-40"
          style={{ background: 'linear-gradient(135deg, #FF6B00, #FF8A3D)' }}
        >
          {loading ? (isReg ? '注册中…' : '登录中…') : (isReg ? '立即注册' : '立即登录')}
        </button>

        {/* 切换注册/登录 */}
        <p className="text-[12px] text-[#999] text-center mt-4">
          {isReg ? (
            <>已有账号？<button onClick={() => switchMode('password')} className="text-[#FF6B00] font-medium ml-0.5">立即登录</button></>
          ) : (
            <>还没有账号？<button onClick={() => switchMode('register')} className="text-[#FF6B00] font-medium ml-0.5">免费注册</button></>
          )}
        </p>

        {/* 协议 */}
        <p className="text-[11px] text-[#C0C0C0] text-center mt-2">
          {isReg ? '注册' : '登录'}即代表同意
          <span className="text-[#FF6B00]">《用户协议》</span>和
          <span className="text-[#FF6B00]">《隐私政策》</span>
        </p>

        {/* 关闭 */}
        <button onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 flex items-center justify-center rounded-full bg-[#F5F5F5] active:bg-[#EBEBEB]">
          <i className="ri-close-line text-lg text-[#666]" />
        </button>
      </div>
    </div>,
    document.body
  );
}

export default function ProfilePage() {
  const navigate = useNavigate();
  const { isLoggedIn, userInfo, login, logout } = useAuth();
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [footprint, setFootprint] = useState<FootprintItem[]>([]);
  const [center, setCenter] = useState<UserCenterVo | null>(null);
  // 只有退出确认弹窗开着时才需要 pageRect（LoginModal 不需要）
  // 登录弹窗打开时停用 resize/scroll 监听，防止外部重渲染导致受控 input 失焦
  const pageRect = usePrimaryPageRect('[data-primary-page="profile"]', showLogoutDialog && !showLoginModal);

  useEffect(() => {
    if (!isLoggedIn) {
      setCenter(null);
      setFootprint([]);
      return;
    }
    let mounted = true;
    Promise.all([
      userApi.center(),
      userApi.footprints(),
    ]).then(([centerData, footprints]) => {
      if (!mounted) return;
      setCenter(centerData);
      setFootprint(footprints.map(parseFootprint).filter(Boolean) as FootprintItem[]);
    }).catch(() => {
      if (!mounted) return;
      setCenter(null);
      setFootprint([]);
    });
    return () => {
      mounted = false;
    };
  }, [isLoggedIn]);

  const handleLogout = () => {
    logout();
    setShowLogoutDialog(false);
  };

  const handleOrderClick = (status: string) => {
    if (!isLoggedIn) {
      setShowLoginModal(true);
      return;
    }
    navigate(`/orders?status=${status}`);
  };

  const handleAllOrdersClick = () => {
    if (!isLoggedIn) {
      setShowLoginModal(true);
      return;
    }
    navigate('/orders');
  };

  const assetItems = [
    { label: '积分', value: isLoggedIn ? String(center?.currentPoints ?? 0) : '--', icon: 'ri-copper-coin-line', color: '#FAAD14', path: '/points-mall' },
    { label: '优惠券', value: isLoggedIn ? String(center?.couponCount ?? 0) : '--', icon: 'ri-coupon-3-line', color: '#FF4D4F', path: '/coupons' },
    { label: '收藏', value: isLoggedIn ? String(center?.favoriteCount ?? 0) : '--', icon: 'ri-heart-3-line', color: '#FF7A45', path: '/favorites' },
  ];

  const orderItems = baseOrderItems.map((item) => ({
    ...item,
    count: center ? Number(center[item.countKey] || 0) : 0,
  }));

  return (
    <>
      <div
        className="relative w-full h-full bg-[#F7F8FA] flex flex-col"
        data-primary-page="profile"
      >
        <div
          className="flex-1 overflow-y-auto scrollbar-hide"
          style={{
            paddingTop: '0px',
            paddingBottom: '16px',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {/* 顶部用户信息区 */}
          <div className="px-4 pt-12 pb-5 bg-white">
            {isLoggedIn ? (
              <div className="flex items-center gap-4">
                <div className="relative flex-shrink-0">
                  {userInfo?.avatar ? (
                    <img src={userInfo.avatar} alt={userInfo.nickname || '用户头像'} className="w-[62px] h-[62px] rounded-full object-cover shadow-lg" />
                  ) : (
                    <div className="w-[62px] h-[62px] rounded-full bg-gradient-to-br from-[#FF6B00] to-[#FF8A3D] flex items-center justify-center shadow-lg">
                      <i className="ri-user-3-line text-3xl text-white"></i>
                    </div>
                  )}
                  <div className="absolute bottom-0 right-0 w-5 h-5 bg-white rounded-full flex items-center justify-center border-2 border-[#FF6B00] shadow-sm">
                    <i className="ri-pencil-line text-[9px] text-[#FF6B00]"></i>
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h2 className="text-[17px] font-semibold text-[#1A1A1A] truncate">{center?.profile?.nickname || userInfo?.nickname || '用户昵称'}</h2>
                    <span className="flex-shrink-0 text-[10px] text-[#FF6B00] bg-[#FFF4E6] px-2 py-0.5 rounded-full font-medium">{center?.profile?.memberLevel || userInfo?.memberLevel || '普通会员'}</span>
                  </div>
                  <p className="text-xs text-[#999] truncate">ID: {center?.profile?.memberId || userInfo?.memberId || userInfo?.userId} · 已注册 {center?.profile?.registeredDays ?? userInfo?.registeredDays ?? 0} 天</p>
                </div>
                <button
                  className="w-8 h-8 flex items-center justify-center rounded-full bg-[#F7F8FA] active:bg-[#EBEBEB] transition-colors flex-shrink-0"
                  onClick={() => navigate('/profile/info')}
                >
                  <i className="ri-arrow-right-s-line text-lg text-[#666]"></i>
                </button>
              </div>
            ) : (
              <button
                className="flex items-center gap-4 w-full active:opacity-80 transition-opacity"
                onClick={() => setShowLoginModal(true)}
              >
                <div className="w-[62px] h-[62px] rounded-full bg-[#F5F5F5] flex items-center justify-center flex-shrink-0 border-2 border-dashed border-[#E0E0E0]">
                  <i className="ri-user-3-line text-3xl text-[#C0C0C0]"></i>
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <h2 className="text-[17px] font-semibold text-[#1A1A1A] mb-1">点击登录</h2>
                  <p className="text-xs text-[#999]">登录后享受更多专属权益 &gt;</p>
                </div>
                <div className="w-8 h-8 flex items-center justify-center flex-shrink-0">
                  <i className="ri-arrow-right-s-line text-lg text-[#C8C8C8]"></i>
                </div>
              </button>
            )}

            <div className="mt-5 grid grid-cols-3 divide-x divide-[#F0F0F0] bg-[#F7F8FA] rounded-xl py-3">
              {assetItems.map((stat) => (
                <button
                  key={stat.label}
                  className="flex flex-col items-center gap-1 py-1 active:opacity-70 transition-opacity"
                  onClick={() => {
                    if (!isLoggedIn) { setShowLoginModal(true); return; }
                    navigate(stat.path);
                  }}
                >
                  <div className="flex items-center gap-1">
                    <div className="w-4 h-4 flex items-center justify-center">
                      <i className={`${stat.icon} text-sm`} style={{ color: isLoggedIn ? stat.color : '#C0C0C0' }}></i>
                    </div>
                    <span className={`text-[18px] font-bold ${isLoggedIn ? 'text-[#1A1A1A]' : 'text-[#C0C0C0]'}`}>{stat.value}</span>
                  </div>
                  <span className="text-[11px] text-[#999]">{stat.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mx-4 mt-3 bg-white rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-4 pt-4 pb-3">
              <h3 className="text-[14px] font-semibold text-[#1A1A1A]">我的订单</h3>
              <button
                className="flex items-center gap-0.5 text-xs text-[#999] active:text-[#FF6B00] transition-colors"
                onClick={handleAllOrdersClick}
              >
                <span>全部订单</span>
                <i className="ri-arrow-right-s-line text-sm"></i>
              </button>
            </div>
            <div className="grid grid-cols-4 pb-4">
              {orderItems.map((item) => (
                <button
                  key={item.label}
                  className="flex flex-col items-center gap-2 active:opacity-70 transition-opacity"
                  onClick={() => handleOrderClick(item.status)}
                >
                  <div className="relative w-11 h-11 rounded-lg flex items-center justify-center" style={{ background: `${item.color}15` }}>
                    <div className="w-6 h-6 flex items-center justify-center">
                      <i className={`${item.icon} text-xl`} style={{ color: isLoggedIn ? item.color : '#C0C0C0' }}></i>
                    </div>
                    {isLoggedIn && item.count > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#FF4D4F] text-white text-[9px] rounded-full flex items-center justify-center font-medium">
                        {item.count}
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-[#666]">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {isLoggedIn && footprint.length > 0 && (
            <div className="mx-4 mt-3 bg-white rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-4 pt-4 pb-3">
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 flex items-center justify-center">
                    <i className="ri-footprint-line text-sm text-[#FF6B00]"></i>
                  </div>
                  <h3 className="text-[14px] font-semibold text-[#1A1A1A]">浏览足迹</h3>
                </div>
                <button
                  onClick={() => navigate('/footprint')}
                  className="flex items-center gap-0.5 text-xs text-[#999] active:text-[#FF6B00] transition-colors"
                >
                  <span>更多</span>
                  <i className="ri-arrow-right-s-line text-sm"></i>
                </button>
              </div>
              <div className="flex gap-3 px-4 pb-4 overflow-x-auto scrollbar-hide" style={{ WebkitOverflowScrolling: 'touch' }}>
                {footprint.map((item) => (
                  <button
                    key={item.id}
                    className="flex-shrink-0 w-[88px] flex flex-col gap-1.5 active:opacity-75 transition-opacity"
                    onClick={() => navigate(`/detail/${item.id}`)}
                  >
                    <div className="w-[88px] h-[88px] rounded-lg overflow-hidden bg-[#F5F5F5]">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover object-top" />
                    </div>
                    <p className="text-[11px] text-[#333] leading-tight line-clamp-2 text-left">{item.name}</p>
                    <p className="text-[12px] font-semibold text-[#FF6B00] text-left">¥{item.price}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mx-4 mt-3 bg-white rounded-xl overflow-hidden">
            <div className="px-4 pt-4 pb-3">
              <h3 className="text-[14px] font-semibold text-[#1A1A1A]">我的服务</h3>
            </div>
            <div className="divide-y divide-[#F7F8FA]">
              {menuItems.map((item, index) => (
                <button
                  key={index}
                  onClick={() => navigate(item.path)}
                  className="w-full px-4 py-3.5 flex items-center justify-between active:bg-[#F7F8FA] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: item.bg }}>
                      <div className="w-5 h-5 flex items-center justify-center">
                        <i className={`${item.icon} text-lg`} style={{ color: item.color }}></i>
                      </div>
                    </div>
                    <span className="text-[14px] text-[#1A1A1A]">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {item.badge && (
                      <span className="w-4 h-4 bg-[#FF4D4F] text-white text-[9px] rounded-full flex items-center justify-center font-medium">
                        {item.badge}
                      </span>
                    )}
                    <div className="w-4 h-4 flex items-center justify-center">
                      <i className="ri-arrow-right-s-line text-base text-[#C8C8C8]"></i>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {isLoggedIn && (
            <div className="mx-4 mt-3 mb-2">
              <button
                onClick={() => setShowLogoutDialog(true)}
                className="w-full py-3.5 text-[14px] text-[#FF4D4F] bg-white rounded-xl active:bg-[#FFF1F0] transition-colors"
              >
                退出登录
              </button>
            </div>
          )}

          {!isLoggedIn && (
            <div className="mx-4 mt-3 mb-2">
              <button
                onClick={() => setShowLoginModal(true)}
                className="w-full py-3.5 text-[14px] font-semibold text-white rounded-xl active:opacity-90 transition-opacity"
                style={{ background: 'linear-gradient(135deg, #FF6B00, #FF8A3D)' }}
              >
                立即登录
              </button>
            </div>
          )}
        </div>
      </div>

      {showLogoutDialog && (
        <PrimaryPageSheet pageRect={pageRect} maskClassName="bg-black/40 justify-center">
          <div
            className="bg-white w-full rounded-t-2xl px-5 pt-6"
            style={{ paddingBottom: 'max(32px, env(safe-area-inset-bottom, 32px))' }}
          >
            <div className="w-10 h-1 bg-[#E8E8E8] rounded-full mx-auto mb-5"></div>
            <h3 className="text-[16px] font-semibold text-[#1A1A1A] text-center mb-1.5">确认退出登录？</h3>
            <p className="text-[13px] text-[#999] text-center mb-6">退出后需要重新登录才能使用完整功能</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowLogoutDialog(false)}
                className="flex-1 py-3.5 bg-[#F5F5F5] text-[#666] text-[14px] rounded-xl active:bg-[#EBEBEB] transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 py-3.5 bg-[#FF4D4F] text-white text-[14px] rounded-xl active:opacity-90 transition-opacity"
              >
                确认退出
              </button>
            </div>
          </div>
        </PrimaryPageSheet>
      )}

      {showLoginModal && (
        <LoginModal onClose={() => setShowLoginModal(false)} />
      )}
    </>
  );
}

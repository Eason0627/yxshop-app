import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import SubPageNavbar from '../../../../../components/feature/SubPageNavbar';
import { authApi } from '../../../../../api';

export default function BindPhonePage() {
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [countdown, setCountdown] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startCountdown = () => {
    setCountdown(60);
    timerRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSendCode = async () => {
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      setErrors(prev => ({ ...prev, phone: '请输入正确的手机号' }));
      return;
    }
    setErrors(prev => ({ ...prev, phone: '' }));
    try {
      await authApi.sendCode({ phone, account: phone, scene: 'bind_phone' });
      startCountdown();
    } catch (error) {
      setErrors(prev => ({ ...prev, code: error instanceof Error ? error.message : '验证码发送失败' }));
    }
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!phone) errs.phone = '请输入手机号';
    else if (!/^1[3-9]\d{9}$/.test(phone)) errs.phone = '请输入正确的手机号';
    if (!code) errs.code = '请输入验证码';
    else if (code.length !== 6) errs.code = '验证码为6位数字';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      await authApi.bindPhone({ phone, code, scene: 'bind_phone' });
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        navigate(-1);
      }, 1500);
    } catch (error) {
      setErrors(prev => ({ ...prev, submit: error instanceof Error ? error.message : '手机绑定失败' }));
    } finally {
      setSubmitting(false);
    }
  };

  const handlePhoneChange = (val: string) => {
    setPhone(val);
    if (errors.phone) setErrors(prev => ({ ...prev, phone: '' }));
  };

  const handleCodeChange = (val: string) => {
    const numOnly = val.replace(/\D/g, '').slice(0, 6);
    setCode(numOnly);
    if (errors.code) setErrors(prev => ({ ...prev, code: '' }));
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA]">
      <SubPageNavbar title="绑定手机" />

      <div style={{ paddingTop: '68px' }} className="px-4">
        {/* 说明文字 */}
        <div className="mb-4">
          <p className="text-[13px] text-[#999]">绑定手机号后，可用于登录、找回密码等操作</p>
        </div>

        <div className="bg-white rounded-lg overflow-hidden" style={{ boxShadow: '0 1px 8px rgba(0,0,0,0.04)' }}>
          {/* 手机号输入 */}
          <div className="px-4 py-3.5 border-b border-[#F5F5F5]">
            <div className="text-[12px] text-[#999] mb-1.5">手机号</div>
            <div className="flex items-center gap-2">
              <span className="text-[14px] text-[#1A1A1A] flex-shrink-0">+86</span>
              <div className="w-px h-4 bg-[#E8E8E8] flex-shrink-0"></div>
              <input
                type="tel"
                value={phone}
                onChange={e => handlePhoneChange(e.target.value)}
                placeholder="请输入手机号"
                maxLength={11}
                className="flex-1 text-[14px] text-[#1A1A1A] outline-none bg-transparent placeholder-[#C8C8C8]"
              />
            </div>
            {errors.phone && <p className="text-[11px] text-[#FF4D4F] mt-1">{errors.phone}</p>}
          </div>

          {/* 验证码输入 */}
          <div className="px-4 py-3.5">
            <div className="text-[12px] text-[#999] mb-1.5">验证码</div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={code}
                onChange={e => handleCodeChange(e.target.value)}
                placeholder="请输入6位验证码"
                inputMode="numeric"
                className="flex-1 text-[14px] text-[#1A1A1A] outline-none bg-transparent placeholder-[#C8C8C8]"
              />
              <button
                onClick={handleSendCode}
                disabled={countdown > 0}
                className={`flex-shrink-0 px-3 py-1.5 rounded text-[13px] font-medium transition-all ${
                  countdown > 0
                    ? 'bg-[#F5F5F5] text-[#BFBFBF]'
                    : 'bg-[#FFF4E6] text-[#FF6B00] active:opacity-80'
                }`}
              >
                {countdown > 0 ? `${countdown}s后重发` : '获取验证码'}
              </button>
            </div>
            {errors.code && <p className="text-[11px] text-[#FF4D4F] mt-1">{errors.code}</p>}
          </div>
        </div>

        {/* 提交按钮 */}
        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full mt-6 py-3.5 bg-[#FF6B00] text-white text-[15px] font-medium rounded-lg active:opacity-90 transition-opacity disabled:opacity-60"
        >
          {submitting ? '提交中...' : '确认绑定'}
        </button>
        {errors.submit && <p className="text-center text-[12px] text-[#FF4D4F] mt-3">{errors.submit}</p>}

        <p className="text-center text-[12px] text-[#999] mt-4">
          绑定即表示同意
          <span className="text-[#FF6B00] mx-0.5">《用户协议》</span>
          和
          <span className="text-[#FF6B00] mx-0.5">《隐私政策》</span>
        </p>
      </div>

      {/* 成功 Toast */}
      {showSuccess && (
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[100] bg-[#1A1A1A]/80 text-white text-[13px] px-5 py-3 rounded-lg flex items-center gap-2">
          <div className="w-4 h-4 flex items-center justify-center">
            <i className="ri-checkbox-circle-line text-[#00B96B]"></i>
          </div>
          手机绑定成功
        </div>
      )}
    </div>
  );
}

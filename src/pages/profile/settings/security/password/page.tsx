import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SubPageNavbar from '../../../../../components/feature/SubPageNavbar';
import { authApi } from '../../../../../api';

type StrengthLevel = 'weak' | 'medium' | 'strong' | '';

function getStrength(pwd: string): StrengthLevel {
  if (!pwd) return '';
  if (pwd.length < 6) return 'weak';
  const hasLetter = /[a-zA-Z]/.test(pwd);
  const hasNumber = /[0-9]/.test(pwd);
  const hasSymbol = /[^a-zA-Z0-9]/.test(pwd);
  const score = [hasLetter, hasNumber, hasSymbol].filter(Boolean).length;
  if (score === 1) return 'weak';
  if (score === 2) return 'medium';
  return 'strong';
}

const strengthConfig: Record<StrengthLevel, { label: string; color: string; bars: number }> = {
  '': { label: '', color: '', bars: 0 },
  weak: { label: '弱', color: '#FF4D4F', bars: 1 },
  medium: { label: '中', color: '#FAAD14', bars: 2 },
  strong: { label: '强', color: '#00B96B', bars: 3 },
};

export default function ChangePasswordPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ current: '', newPwd: '', confirm: '' });
  const [showPwd, setShowPwd] = useState({ current: false, newPwd: false, confirm: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const strength = getStrength(form.newPwd);
  const strengthInfo = strengthConfig[strength];

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.current) errs.current = '请输入当前密码';
    if (!form.newPwd) errs.newPwd = '请输入新密码';
    else if (form.newPwd.length < 6) errs.newPwd = '密码不能少于6位';
    if (!form.confirm) errs.confirm = '请确认新密码';
    else if (form.confirm !== form.newPwd) errs.confirm = '两次密码输入不一致';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      await authApi.changePassword({
        oldPassword: form.current,
        newPassword: form.newPwd,
      });
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        navigate(-1);
      }, 1500);
    } catch (error) {
      setErrors({ submit: error instanceof Error ? error.message : '密码修改失败' });
    } finally {
      setSubmitting(false);
    }
  };

  const toggleShow = (field: keyof typeof showPwd) => {
    setShowPwd(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const handleChange = (field: keyof typeof form, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA]">
      <SubPageNavbar title="修改密码" />

      <div style={{ paddingTop: '68px' }} className="px-4">
        <div className="bg-white rounded-lg overflow-hidden" style={{ boxShadow: '0 1px 8px rgba(0,0,0,0.04)' }}>
          {/* 当前密码 */}
          <div className="px-4 py-3.5 border-b border-[#F5F5F5]">
            <div className="text-[12px] text-[#999] mb-1.5">当前密码</div>
            <div className="flex items-center gap-2">
              <input
                type={showPwd.current ? 'text' : 'password'}
                value={form.current}
                onChange={e => handleChange('current', e.target.value)}
                placeholder="请输入当前密码"
                className="flex-1 text-[14px] text-[#1A1A1A] outline-none bg-transparent placeholder-[#C8C8C8]"
              />
              <button
                className="w-5 h-5 flex items-center justify-center flex-shrink-0"
                onClick={() => toggleShow('current')}
              >
                <i className={`${showPwd.current ? 'ri-eye-line' : 'ri-eye-off-line'} text-[#C8C8C8]`} style={{ fontSize: '16px' }}></i>
              </button>
            </div>
            {errors.current && <p className="text-[11px] text-[#FF4D4F] mt-1">{errors.current}</p>}
          </div>

          {/* 新密码 */}
          <div className="px-4 py-3.5 border-b border-[#F5F5F5]">
            <div className="text-[12px] text-[#999] mb-1.5">新密码</div>
            <div className="flex items-center gap-2">
              <input
                type={showPwd.newPwd ? 'text' : 'password'}
                value={form.newPwd}
                onChange={e => handleChange('newPwd', e.target.value)}
                placeholder="请输入新密码（至少6位）"
                className="flex-1 text-[14px] text-[#1A1A1A] outline-none bg-transparent placeholder-[#C8C8C8]"
              />
              <button
                className="w-5 h-5 flex items-center justify-center flex-shrink-0"
                onClick={() => toggleShow('newPwd')}
              >
                <i className={`${showPwd.newPwd ? 'ri-eye-line' : 'ri-eye-off-line'} text-[#C8C8C8]`} style={{ fontSize: '16px' }}></i>
              </button>
            </div>
            {form.newPwd.length > 0 && (
              <div className="flex items-center gap-2 mt-2">
                <div className="flex gap-1">
                  {[1, 2, 3].map(i => (
                    <div
                      key={i}
                      className="h-1 w-8 rounded-full transition-all"
                      style={{ background: strengthInfo.bars >= i ? strengthInfo.color : '#E8E8E8' }}
                    />
                  ))}
                </div>
                <span className="text-[11px]" style={{ color: strengthInfo.color }}>
                  密码强度：{strengthInfo.label}
                </span>
              </div>
            )}
            {errors.newPwd && <p className="text-[11px] text-[#FF4D4F] mt-1">{errors.newPwd}</p>}
          </div>

          {/* 确认新密码 */}
          <div className="px-4 py-3.5">
            <div className="text-[12px] text-[#999] mb-1.5">确认新密码</div>
            <div className="flex items-center gap-2">
              <input
                type={showPwd.confirm ? 'text' : 'password'}
                value={form.confirm}
                onChange={e => handleChange('confirm', e.target.value)}
                placeholder="请再次输入新密码"
                className="flex-1 text-[14px] text-[#1A1A1A] outline-none bg-transparent placeholder-[#C8C8C8]"
              />
              <button
                className="w-5 h-5 flex items-center justify-center flex-shrink-0"
                onClick={() => toggleShow('confirm')}
              >
                <i className={`${showPwd.confirm ? 'ri-eye-line' : 'ri-eye-off-line'} text-[#C8C8C8]`} style={{ fontSize: '16px' }}></i>
              </button>
            </div>
            {errors.confirm && <p className="text-[11px] text-[#FF4D4F] mt-1">{errors.confirm}</p>}
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full mt-6 py-3.5 bg-[#FF6B00] text-white text-[15px] font-medium rounded-lg active:opacity-90 transition-opacity disabled:opacity-60"
        >
          {submitting ? '提交中...' : '确认修改'}
        </button>
        {errors.submit && <p className="text-center text-[12px] text-[#FF4D4F] mt-3">{errors.submit}</p>}

        <p className="text-center text-[12px] text-[#999] mt-4">
          忘记当前密码？
          <span className="text-[#FF6B00] ml-1">通过手机号验证重置</span>
        </p>
      </div>

      {showSuccess && (
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[100] bg-[#1A1A1A]/80 text-white text-[13px] px-5 py-3 rounded-lg flex items-center gap-2">
          <div className="w-4 h-4 flex items-center justify-center">
            <i className="ri-checkbox-circle-line text-[#00B96B]"></i>
          </div>
          密码修改成功
        </div>
      )}
    </div>
  );
}

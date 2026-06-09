import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SubPageNavbar from '../../../../components/feature/SubPageNavbar';
import { userApi } from '../../../../api';

export default function SecurityPage() {
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');

  useEffect(() => {
    userApi.me()
      .then((profile) => setPhone(profile.phone || ''))
      .catch(() => setPhone(''));
  }, []);

  const phoneDesc = phone
    ? `已绑定 ${phone.replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2')}`
    : '未绑定手机号';

  const items = [
    {
      icon: 'ri-lock-password-line',
      label: '修改密码',
      desc: '定期修改密码保障账号安全',
      path: '/settings/security/password',
    },
    {
      icon: 'ri-smartphone-line',
      label: '绑定手机',
      desc: phoneDesc,
      path: '/settings/security/phone',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F8FA]">
      <SubPageNavbar title="账号安全" />

      <div style={{ paddingTop: '52px' }}>
        {/* 安全提示 */}
        <div className="mx-4 mt-4 bg-[#FFF3E8] rounded-lg px-4 py-3 flex items-start gap-3">
          <div className="w-4 h-4 flex items-center justify-center mt-0.5 flex-shrink-0">
            <i className="ri-shield-check-line text-[#FF6B00]" style={{ fontSize: '15px' }}></i>
          </div>
          <p className="text-[12px] text-[#FF6B00] leading-relaxed">
            为保障您的账号安全，建议定期修改密码并绑定手机号，以便找回账号。
          </p>
        </div>

        {/* 功能列表 */}
        <div className="mx-4 mt-3 bg-white rounded-lg overflow-hidden" style={{ boxShadow: '0 1px 8px rgba(0,0,0,0.04)' }}>
          {items.map((item, idx) => (
            <button
              key={idx}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-4 py-4 active:bg-[#F7F8FA] transition-colors ${
                idx < items.length - 1 ? 'border-b border-[#F5F5F5]' : ''
              }`}
            >
              <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 bg-[#FFF3E8]">
                <div className="w-5 h-5 flex items-center justify-center">
                  <i className={`${item.icon} text-[#FF6B00]`} style={{ fontSize: '18px' }}></i>
                </div>
              </div>
              <div className="flex-1 text-left">
                <div className="text-[14px] text-[#1A1A1A] font-medium">{item.label}</div>
                <div className="text-[12px] text-[#999] mt-0.5">{item.desc}</div>
              </div>
              <div className="w-4 h-4 flex items-center justify-center">
                <i className="ri-arrow-right-s-line text-base text-[#C8C8C8]"></i>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

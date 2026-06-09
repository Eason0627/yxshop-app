import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import SubPageNavbar from '../../../components/feature/SubPageNavbar';
import { DateWheelPicker } from '../../../components/base/WheelPicker';
import { userApi, uploadFile } from '../../../api';
import type { UserProfileVo } from '../../../types/backend';

interface InfoItem {
  label: string;
  value: string;
  key: string;
  type?: 'text' | 'gender' | 'date' | 'phone';
}

function maskPhone(phone?: string) {
  if (!phone) return '';
  return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
}

export default function ProfileInfoPage() {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language === 'en';

  const [profile, setProfile] = useState<UserProfileVo | null>(null);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [showGenderSheet, setShowGenderSheet] = useState(false);
  const [showSaveToast, setShowSaveToast] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    userApi.me().then(setProfile).catch(() => setProfile(null));
  }, []);

  function genderLabel(gender?: number) {
    if (gender === 1) return t('male');
    if (gender === 2) return t('female');
    return t('secret');
  }

  const infoList: InfoItem[] = useMemo(() => ([
    { label: t('nickname'), value: profile?.nickname || '', key: 'nickname', type: 'text' },
    { label: t('gender'),   value: genderLabel(profile?.gender), key: 'gender', type: 'gender' },
    { label: t('birthday'), value: profile?.birthday || '', key: 'birthday', type: 'date' },
    { label: t('phone'),    value: maskPhone(profile?.phone), key: 'phone', type: 'phone' },
    { label: t('bio'),      value: profile?.bio || '', key: 'bio', type: 'text' },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ]), [profile, i18n.language]);

  const handleEdit = (item: InfoItem) => {
    if (item.type === 'phone')  { navigate('/settings/security'); return; }
    if (item.type === 'gender') { setShowGenderSheet(true); return; }
    if (item.type === 'date')   { setEditValue(item.value); setShowDatePicker(true); return; }
    setEditingKey(item.key);
    setEditValue(item.value);
  };

  const handleBirthdayConfirm = async (dateStr: string) => {
    setShowDatePicker(false);
    if (!profile) return;
    const next = await userApi.updateMe({ birthday: dateStr });
    setProfile(next);
    triggerToast();
  };

  const triggerToast = () => {
    setShowSaveToast(true);
    setTimeout(() => setShowSaveToast(false), 1800);
  };

  const handleSave = async () => {
    if (!editingKey || !profile) return;
    const payload: Partial<UserProfileVo> = {};
    if (editingKey === 'nickname') payload.nickname = editValue;
    if (editingKey === 'birthday') payload.birthday = editValue;
    if (editingKey === 'bio')      payload.bio = editValue;
    const next = await userApi.updateMe(payload);
    setProfile(next);
    setEditingKey(null);
    setEditValue('');
    triggerToast();
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const url = await uploadFile(file, 'avatar');
      const next = await userApi.updateMe({ avatar: url });
      setProfile(next);
      triggerToast();
    } catch { /* silent */ } finally {
      setUploadingAvatar(false);
      if (avatarInputRef.current) avatarInputRef.current.value = '';
    }
  };

  const handleGenderSelect = async (key: 'male' | 'female' | 'secret') => {
    if (!profile) return;
    const genderNum = key === 'male' ? 1 : key === 'female' ? 2 : 0;
    const next = await userApi.updateMe({ gender: genderNum });
    setProfile(next);
    setShowGenderSheet(false);
    triggerToast();
  };

  const genderOptions: { key: 'male' | 'female' | 'secret'; label: string }[] = [
    { key: 'male',   label: t('male') },
    { key: 'female', label: t('female') },
    { key: 'secret', label: t('secret') },
  ];

  return (
    <>
      <div className="fixed inset-0 bg-[#F7F8FA] flex flex-col">
        <SubPageNavbar title={t('edit_profile')} />

        <div className="flex-1 overflow-y-auto scrollbar-hide" style={{ paddingTop: '52px' }}>
          {/* Avatar */}
          <div className="bg-white mt-3 mx-4 rounded-2xl px-4 py-5 flex flex-col items-center gap-3">
            <div className="relative cursor-pointer" onClick={() => avatarInputRef.current?.click()}>
              {profile?.avatar ? (
                <img
                  src={profile.avatar}
                  alt={profile.nickname || ''}
                  className="w-[80px] h-[80px] rounded-full object-cover border-2 border-[#FFD9B3]"
                />
              ) : (
                <div className="w-[80px] h-[80px] rounded-full bg-[#FFF4E6] flex items-center justify-center border-2 border-[#FFD9B3]">
                  <i className="ri-user-3-line text-4xl text-[#FF6B00]" />
                </div>
              )}
              <div className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-[#FF6B00] flex items-center justify-center border-2 border-white">
                {uploadingAvatar
                  ? <i className="ri-loader-4-line text-[10px] text-white animate-spin" />
                  : <i className="ri-camera-line text-[10px] text-white" />}
              </div>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
              />
            </div>
            <span className="text-[11px] text-[#BBB]">{t('click_change_avatar')}</span>
          </div>

          {/* Info list */}
          <div className="bg-white mt-3 mx-4 rounded-2xl overflow-hidden mb-6">
            <div className="divide-y divide-[#F7F8FA]">
              {infoList.map((item) => (
                <button
                  key={item.key}
                  onClick={() => handleEdit(item)}
                  className="w-full px-4 py-4 flex items-center justify-between active:bg-[#F7F8FA] transition-colors"
                >
                  <span className="text-[13px] text-[#999] w-16 text-left flex-shrink-0">{item.label}</span>
                  <div className="flex-1 flex items-center justify-end gap-2 min-w-0">
                    <span className="text-[14px] text-[#1A1A1A] truncate max-w-[180px]">
                      {item.value || '-'}
                    </span>
                    {item.type === 'phone'
                      ? <span className="text-[11px] text-[#FF6B00] flex-shrink-0">{t('go_modify')}</span>
                      : <div className="w-4 h-4 flex items-center justify-center flex-shrink-0">
                          <i className="ri-arrow-right-s-line text-base text-[#C8C8C8]" />
                        </div>
                    }
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Text edit sheet ── */}
      {editingKey && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-end">
          <div
            className="bg-white w-full rounded-t-3xl px-5 pt-5 animate-slide-up"
            style={{ paddingBottom: 'max(24px, env(safe-area-inset-bottom, 24px))' }}
          >
            <div className="w-10 h-1 bg-[#E8E8E8] rounded-full mx-auto mb-4" />
            <h3 className="text-[15px] font-semibold text-[#1A1A1A] mb-4">
              {t('edit_field', { field: infoList.find(i => i.key === editingKey)?.label })}
            </h3>
            <input
              type="text"
              value={editValue}
              onChange={e => setEditValue(e.target.value)}
              maxLength={editingKey === 'bio' ? 50 : 20}
              className="w-full h-[44px] bg-[#F5F5F5] rounded-xl px-4 text-[14px] text-[#1A1A1A] outline-none border-none"
              autoFocus
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => setEditingKey(null)}
                className="flex-1 py-3 bg-[#F5F5F5] text-[#666] text-[14px] rounded-2xl active:bg-[#EBEBEB] transition-colors"
              >
                {t('cancel')}
              </button>
              <button
                onClick={handleSave}
                className="flex-1 py-3 bg-[#FF6B00] text-white text-[14px] rounded-2xl active:opacity-90 transition-opacity"
              >
                {t('save')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Birthday wheel picker ── */}
      {showDatePicker && (
        <DateWheelPicker
          value={editValue}
          onConfirm={handleBirthdayConfirm}
          onCancel={() => setShowDatePicker(false)}
          title={t('edit_birthday')}
          yearLabel={isEn ? t('year_label') : '年'}
          monthLabel={isEn ? t('month_label') : '月'}
          dayLabel={isEn ? t('day_label') : '日'}
          confirmText={t('save')}
          cancelText={t('cancel')}
        />
      )}

      {/* ── Gender sheet ── */}
      {showGenderSheet && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-end">
          <div
            className="bg-white w-full rounded-t-3xl px-5 pt-5 animate-slide-up"
            style={{ paddingBottom: 'max(24px, env(safe-area-inset-bottom, 24px))' }}
          >
            <div className="w-10 h-1 bg-[#E8E8E8] rounded-full mx-auto mb-4" />
            <h3 className="text-[15px] font-semibold text-[#1A1A1A] mb-4 text-center">
              {t('select_gender')}
            </h3>
            {genderOptions.map(opt => (
              <button
                key={opt.key}
                onClick={() => handleGenderSelect(opt.key)}
                className="w-full py-3.5 text-[14px] text-[#1A1A1A] border-b border-[#F5F5F5] last:border-0 active:bg-[#F7F8FA] transition-colors text-center"
              >
                {opt.label}
              </button>
            ))}
            <button
              onClick={() => setShowGenderSheet(false)}
              className="w-full mt-3 py-3 bg-[#F5F5F5] text-[#666] text-[14px] rounded-2xl active:bg-[#EBEBEB] transition-colors"
            >
              {t('cancel')}
            </button>
          </div>
        </div>
      )}

      {/* ── Save toast ── */}
      {showSaveToast && (
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[60] bg-black/70 text-white text-[13px] px-5 py-2.5 rounded-xl pointer-events-none">
          {t('save_success')}
        </div>
      )}
    </>
  );
}

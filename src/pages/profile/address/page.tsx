import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SubPageNavbar from '../../../components/feature/SubPageNavbar';
import { useAuth } from '../../../contexts/AuthContext';
import { userApi } from '../../../api';
import type { AddressVo } from '../../../types/backend';

interface Address {
  id: string;
  name: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  detail: string;
  address: string;
  isDefault: boolean;
}

function toAddress(address: AddressVo): Address {
  return {
    id: String(address.addressId),
    name: address.receiverName,
    phone: address.phone,
    province: address.province || '',
    city: address.city || '',
    district: address.district || '',
    detail: address.detail || '',
    address: address.fullAddress || `${address.province || ''}${address.city || ''}${address.district || ''}${address.detail || ''}`,
    isDefault: Boolean(address.defaultAddress),
  };
}

export default function AddressListPage() {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const [addressList, setAddressList] = useState<Address[]>([]);
  const [isBatchMode, setIsBatchMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const loadAddresses = () => {
    if (!isLoggedIn) {
      setAddressList([]);
      return;
    }
    userApi.addresses()
      .then((items) => setAddressList(items.map(toAddress)))
      .catch(() => setAddressList([]));
  };

  useEffect(() => {
    loadAddresses();
  }, [isLoggedIn]);

  const showToast = (msg: string) => {
    const el = document.createElement('div');
    el.className = 'fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gray-800/90 text-white px-6 py-3 rounded-lg text-sm z-[200]';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1800);
  };

  const handleSetDefault = async (id: string) => {
    await userApi.setDefaultAddress(id);
    setAddressList((prev) => prev.map((item) => ({ ...item, isDefault: item.id === id })));
  };

  const handleDelete = async (id: string) => {
    await userApi.deleteAddress(id);
    setAddressList((prev) => prev.filter((item) => item.id !== id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    showToast('地址已删除');
  };

  const handleBatchDelete = async () => {
    if (selectedIds.size === 0) {
      showToast('请选择要删除的地址');
      return;
    }
    const ids = Array.from(selectedIds);
    await Promise.all(ids.map((id) => userApi.deleteAddress(id)));
    setAddressList((prev) => prev.filter((item) => !selectedIds.has(item.id)));
    setSelectedIds(new Set());
    setIsBatchMode(false);
    showToast(`已删除 ${ids.length} 个地址`);
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAll = () => {
    setSelectedIds(selectedIds.size === addressList.length ? new Set() : new Set(addressList.map((item) => item.id)));
  };

  const navRightContent = addressList.length > 0 ? (
    <button
      onClick={() => {
        setIsBatchMode((value) => !value);
        setSelectedIds(new Set());
      }}
      className="text-sm font-medium"
      style={{ color: isBatchMode ? '#FF6B00' : '#666' }}
    >
      {isBatchMode ? '取消' : '管理'}
    </button>
  ) : undefined;

  return (
    <div className="fixed inset-0 bg-[#F7F8FA] flex flex-col">
      <SubPageNavbar title={isBatchMode ? `已选 ${selectedIds.size} 个` : '收货地址'} rightContent={navRightContent} />

      {isBatchMode && (
        <div className="flex-shrink-0 bg-[#FFF8F0] px-4 py-2 flex items-center gap-2 border-b border-[#FFE8CC]" style={{ marginTop: '52px' }}>
          <div className="w-4 h-4 flex items-center justify-center">
            <i className="ri-information-line text-[13px] text-[#FF6B00]" />
          </div>
          <span className="text-[12px] text-[#FF6B00]">选择要删除的地址</span>
          <button onClick={handleSelectAll} className="ml-auto text-[12px] font-medium" style={{ color: selectedIds.size === addressList.length ? '#FF6B00' : '#999' }}>
            {selectedIds.size === addressList.length ? '取消全选' : '全选'}
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto scrollbar-hide" style={{ paddingTop: isBatchMode ? '0px' : '52px', paddingBottom: '80px', WebkitOverflowScrolling: 'touch' }}>
        {addressList.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full">
            <div className="w-20 h-20 flex items-center justify-center rounded-full bg-[#FFF3E8] mb-5">
              <i className="ri-map-pin-line" style={{ fontSize: '36px', color: '#FF6B00' }} />
            </div>
            <p className="font-medium text-gray-700 mb-1" style={{ fontSize: '16px' }}>
              {isLoggedIn ? '暂无收货地址' : '登录后可管理收货地址'}
            </p>
            <p className="text-gray-400 text-sm">
              {isLoggedIn ? '添加地址后可快速下单' : '当前未登录，暂无收货地址'}
            </p>
          </div>
        ) : (
          <div className="px-4 pt-4 space-y-3">
            {addressList.map((address) => (
              <div key={address.id} className="bg-white rounded-2xl p-4 shadow-sm">
                <div className="flex items-start gap-3">
                  {isBatchMode && (
                    <button
                      onClick={() => handleToggleSelect(address.id)}
                      className="mt-1 w-5 h-5 rounded-full border flex items-center justify-center flex-shrink-0"
                      style={{ borderColor: selectedIds.has(address.id) ? '#FF6B00' : '#DADADA', background: selectedIds.has(address.id) ? '#FF6B00' : '#fff' }}
                    >
                      {selectedIds.has(address.id) && <i className="ri-check-line text-white text-xs" />}
                    </button>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-semibold text-gray-900 text-[15px]">{address.name}</span>
                      <span className="text-gray-500 text-[13px]">{address.phone}</span>
                      {address.isDefault && <span className="px-1.5 py-0.5 rounded bg-[#FFF3E8] text-[#FF6B00] text-[10px]">默认</span>}
                    </div>
                    <p className="text-[13px] text-gray-700 leading-relaxed">{address.address}</p>
                    <div className="mt-4 flex items-center justify-between border-t border-gray-50 pt-3">
                      <button onClick={() => handleSetDefault(address.id)} className="flex items-center gap-1.5 text-[12px] text-[#666] active:opacity-60">
                        <span className="w-4 h-4 rounded-full border flex items-center justify-center" style={{ borderColor: address.isDefault ? '#FF6B00' : '#DADADA', background: address.isDefault ? '#FF6B00' : '#fff' }}>
                          {address.isDefault && <i className="ri-check-line text-white text-[10px]" />}
                        </span>
                        默认地址
                      </button>
                      <div className="flex items-center gap-4">
                        <button className="flex items-center gap-1 text-[12px] text-[#666] active:opacity-60" onClick={() => navigate(`/address/edit/${address.id}`)}>
                          <i className="ri-edit-line text-sm" />
                          编辑
                        </button>
                        <button className="flex items-center gap-1 text-[12px] text-[#FF4D4F] active:opacity-60" onClick={() => handleDelete(address.id)}>
                          <i className="ri-delete-bin-line text-sm" />
                          删除
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 底部按钮 — 始终显示 */}
      <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-[#F0F0F0] px-4 py-3 z-50" style={{ paddingBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))' }}>
        {isBatchMode ? (
          <button onClick={handleBatchDelete} disabled={selectedIds.size === 0}
            className="w-full h-[46px] rounded-lg text-[14px] font-semibold flex items-center justify-center gap-2 active:opacity-90"
            style={{ background: selectedIds.size > 0 ? '#FF4D4F' : '#E8E8E8', color: selectedIds.size > 0 ? '#fff' : '#BBB' }}>
            <i className="ri-delete-bin-line text-lg" />删除选中地址
          </button>
        ) : (
          <button onClick={() => navigate(isLoggedIn ? '/address/add' : '/profile')}
            className="w-full h-[46px] rounded-lg bg-[#FF6B00] text-white text-[14px] font-semibold flex items-center justify-center gap-2 active:opacity-90">
            <i className="ri-add-line text-lg" />
            {isLoggedIn ? '添加新地址' : '去登录'}
          </button>
        )}
      </div>
    </div>
  );
}

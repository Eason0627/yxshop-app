import { useState, useMemo, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { marketingApi, orderApi, userApi } from '../../../../api';
import type { AddressVo, UserCouponVo } from '../../../../types/backend';

interface OrderItem {
  id: number | string;
  productId?: number | string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  specs?: string;
  quantity: number;
}

interface AddressView {
  id: string;
  name: string;
  phone: string;
  address: string;
  isDefault: boolean;
  raw: AddressVo;
}

interface CouponView {
  id: string;
  name: string;
  type: string;
  value: number;
  minAmount: number;
}

function toAddressView(address: AddressVo): AddressView {
  return {
    id: String(address.addressId),
    name: address.receiverName,
    phone: address.phone,
    address: address.fullAddress || `${address.province || ''}${address.city || ''}${address.district || ''}${address.detail || ''}`,
    isDefault: Boolean(address.defaultAddress),
    raw: address,
  };
}

function toCouponView(coupon: UserCouponVo): CouponView {
  return {
    id: String(coupon.id),
    name: coupon.name,
    type: coupon.type === 'discount' || coupon.type === 'Discount' ? 'discount' : 'reduce',
    value: Number(coupon.value || 0),
    minAmount: Number(coupon.minAmount || 0),
  };
}

export default function OrderConfirmPage() {
  const navigate = useNavigate();
  const location = useLocation();
  
  // 动态地址管理
  const [allAddresses, setAllAddresses] = useState<AddressView[]>([]);
  const [coupons, setCoupons] = useState<CouponView[]>([]);

  // 监听新增地址
  useEffect(() => {
    const loadData = () => {
      Promise.all([userApi.addresses(), marketingApi.myCoupons()])
        .then(([addresses, couponList]) => {
          const nextAddresses = addresses.map(toAddressView);
          setAllAddresses(nextAddresses);
          const now = Date.now();
          // 只展示真正可用的券：status=1 且在有效期内
          const usable = couponList.filter((c) =>
            c.status === 1 &&
            (!c.endAt || new Date((c.endAt as string).replace(' ', 'T')).getTime() > now)
          );
          setCoupons(usable.map(toCouponView));
          setSelectedAddressId((current) => current || nextAddresses.find((item) => item.isDefault)?.id || nextAddresses[0]?.id);
        })
        .catch(() => {
          setAllAddresses([]);
          setCoupons([]);
        });
    };
    loadData();

    const handleFocus = () => loadData();
    window.addEventListener('focus', handleFocus);

    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, []);
  
  // 获取订单商品
  const orderItems: OrderItem[] = useMemo(() => {
    const state = location.state as any;
    if (!state || !state.items) return [];
    return state.items;
  }, [location.state]);

  const [selectedAddressId, setSelectedAddressId] = useState<string | undefined>();
  const [selectedCouponId, setSelectedCouponId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [showCouponSheet, setShowCouponSheet] = useState(false);
  const [showAddressSheet, setShowAddressSheet] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const selectedAddress = allAddresses.find(a => a.id === selectedAddressId) || allAddresses[0];

  // 计算商品总价
  const subtotal = useMemo(() => {
    return orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [orderItems]);

  // 运费计算（满99免运费）
  const shippingFee = subtotal >= 99 ? 0 : 10;

  const promotionDiscount = 0;

  // 优惠券抵扣
  const couponDiscount = useMemo(() => {
    if (selectedCouponId === null) return 0;
    const coupon = coupons.find(c => c.id === selectedCouponId);
    if (!coupon || subtotal < coupon.minAmount) return 0;
    
    if (coupon.type === 'discount') {
      return subtotal * (1 - coupon.value);
    } else {
      return coupon.value;
    }
  }, [coupons, selectedCouponId, subtotal]);

  // 实付金额
  const totalAmount = Math.max(0, subtotal + shippingFee - promotionDiscount - couponDiscount);

  const handleSubmit = async () => {
    if (!selectedAddress) {
      showToast('请选择收货地址');
      return;
    }
    if (submitting) return;
    setSubmitting(true);
    try {
      const order = await orderApi.create({
        items: orderItems.map((item) => ({
          productId: item.productId || item.id,
          quantity: item.quantity,
          specsText: item.specs,
        })),
        addressId: selectedAddress.id,
        couponId: selectedCouponId || undefined,
        buyerRemark: note,
      });
      navigate('/order/pay', {
        state: {
          orderId: order.orderId,
          orderNumber: order.orderNumber,
          amount: order.orderTotal || totalAmount,
          items: order.items,
        },
      });
    } catch (err: any) {
      showToast(err?.message || '下单失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddNewAddress = () => {
    setShowAddressSheet(false);
    navigate('/address/add');
  };

  const handleEditAddress = (addressId: string) => {
    setShowAddressSheet(false);
    navigate(`/address/edit/${addressId}`);
  };

  const handleDeleteAddress = (addressId: string) => {
    userApi.deleteAddress(addressId).then(() => {
      const filtered = allAddresses.filter((a) => a.id !== addressId);
      setAllAddresses(filtered);
      if (selectedAddressId === addressId) setSelectedAddressId(filtered[0]?.id);
      showToast('地址已删除');
    });
  };

  const showToast = (msg: string) => {
    const el = document.createElement('div');
    el.className = 'fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gray-800/90 text-white px-6 py-3 rounded-xl text-sm z-[200]';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1800);
  };

  const selectedCoupon = coupons.find(c => c.id === selectedCouponId);

  return (
    <div className="fixed inset-0 bg-gray-50 flex flex-col">
      {/* 顶部导航 */}
      <div className="fixed top-0 left-0 right-0 bg-white border-b border-gray-100 z-10">
        <div className="flex items-center h-14 px-4">
          <button onClick={() => navigate(-1)} className="w-8 h-8 flex items-center justify-center">
            <i className="ri-arrow-left-line text-xl text-gray-800"></i>
          </button>
          <h1 className="flex-1 text-center text-base font-medium text-gray-800 pr-8">确认订单</h1>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide" style={{ paddingTop: '56px', paddingBottom: '120px', WebkitOverflowScrolling: 'touch' }}>
        {/* 收货地址 */}
        <div className="bg-white mb-2 px-4 py-4">
          {selectedAddress ? (
            <button 
              onClick={() => setShowAddressSheet(true)}
              className="w-full flex items-start gap-3"
            >
              <i className="ri-map-pin-line text-xl text-red-500 mt-0.5"></i>
              <div className="flex-1 text-left">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-gray-800">{selectedAddress.name}</span>
                  <span className="text-sm text-gray-600">{selectedAddress.phone}</span>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">{selectedAddress.address}</p>
              </div>
              <i className="ri-arrow-right-s-line text-xl text-gray-400"></i>
            </button>
          ) : (
            <button 
              onClick={handleAddNewAddress}
              className="w-full flex items-center gap-3 py-2"
            >
              <i className="ri-add-line text-xl text-orange-500"></i>
              <span className="text-sm text-gray-800">添加收货地址</span>
              <i className="ri-arrow-right-s-line text-xl text-gray-400 ml-auto"></i>
            </button>
          )}
        </div>

        {/* 商品清单 */}
        <div className="bg-white mb-2 px-4 py-4">
          <h3 className="text-sm font-medium text-gray-800 mb-3">商品清单</h3>
          {orderItems.map((item, index) => (
            <div key={`${item.id}-${item.specs}-${index}`} className="flex gap-3 mb-3 last:mb-0">
              <div className="relative flex-shrink-0">
                <img src={item.image} alt={item.name} className="w-20 h-20 rounded-xl object-cover" />
                {item.quantity > 1 && (
                  <div className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-[#FF4D4F] rounded-full flex items-center justify-center">
                    <span className="text-[10px] text-white font-bold">{item.quantity}</span>
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-[13px] text-gray-800 font-medium mb-1.5 line-clamp-2 leading-[1.4]">{item.name}</h4>
                {item.specs && (
                  <div className="mb-2">
                    <span className="inline-flex items-center gap-1 px-2 py-[3px] bg-[#F5F5F8] rounded-md">
                      <i className="ri-price-tag-3-line text-[10px] text-[#999]"></i>
                      <span className="text-[11px] text-[#666]">{item.specs}</span>
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <div className="flex items-baseline gap-0.5">
                    <span className="text-[11px] text-[#FF4D4F] font-semibold">¥</span>
                    <span className="text-[16px] font-bold text-[#FF4D4F] leading-none">{item.price.toFixed(2)}</span>
                    {item.originalPrice && item.originalPrice > item.price && (
                      <span className="text-[11px] text-[#C8C8D0] line-through ml-1">¥{item.originalPrice.toFixed(2)}</span>
                    )}
                  </div>
                  <span className="text-[12px] text-[#999]">x{item.quantity}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 优惠券 */}
        <div className="bg-white mb-2 px-4 py-3">
          <button
            onClick={() => setShowCouponSheet(true)}
            className="flex items-center justify-between w-full"
          >
            <div className="flex items-center gap-2">
              <i className="ri-coupon-line text-lg text-orange-500"></i>
              <span className="text-sm text-gray-800">优惠券</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-red-500">
                {selectedCoupon ? `-¥${couponDiscount.toFixed(2)}` : `${coupons.filter(c => subtotal >= c.minAmount).length}张可用`}
              </span>
              <i className="ri-arrow-right-s-line text-lg text-gray-400"></i>
            </div>
          </button>
        </div>

        {/* 备注 */}
        <div className="bg-white mb-2 px-4 py-3">
          <div className="flex items-center gap-2 mb-2">
            <i className="ri-edit-line text-lg text-gray-600"></i>
            <span className="text-sm text-gray-800">订单备注</span>
          </div>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="选填，请先和商家协商一致"
            className="w-full text-sm text-gray-800 placeholder-gray-400 border-none outline-none bg-gray-50 rounded-lg px-3 py-2"
          />
        </div>

        {/* 费用明细 */}
        <div className="bg-white px-4 py-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">商品总价</span>
            <span className="text-sm text-gray-800">¥{subtotal.toFixed(2)}</span>
          </div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">运费</span>
            <span className="text-sm text-gray-800">
              {shippingFee === 0 ? '免运费' : `¥${shippingFee.toFixed(2)}`}
            </span>
          </div>
          {promotionDiscount > 0 && (
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">店铺促销</span>
              <span className="text-sm text-red-500">-¥{promotionDiscount.toFixed(2)}</span>
            </div>
          )}
          {couponDiscount > 0 && (
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">优惠券</span>
              <span className="text-sm text-red-500">-¥{couponDiscount.toFixed(2)}</span>
            </div>
          )}
          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
            <span className="text-sm font-medium text-gray-800">实付金额</span>
            <span className="text-lg font-bold text-red-500">¥{totalAmount.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* 底部提交按钮 */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 py-3 z-10">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-gray-600">实付金额</span>
          <span className="text-xl font-bold text-red-500">¥{totalAmount.toFixed(2)}</span>
        </div>
        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full h-12 rounded-full bg-gray-800 text-white font-medium text-sm transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {submitting ? '提交中...' : '提交订单'}
        </button>
      </div>

      {/* 地址选择抽屉 */}
      {showAddressSheet && (
        <div className="fixed inset-0 bg-black/50 z-50" onClick={() => setShowAddressSheet(false)}>
          <div
            className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl max-h-[70vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-gray-100 px-4 py-4 flex items-center justify-between">
              <h3 className="text-base font-medium text-gray-800">选择收货地址</h3>
              <button onClick={() => setShowAddressSheet(false)}>
                <i className="ri-close-line text-xl text-gray-600"></i>
              </button>
            </div>
            <div className="p-4">
              {allAddresses.map((addr) => {
                const isSelected = selectedAddressId === addr.id;
                return (
                  <div
                    key={addr.id}
                    className={`w-full mb-3 p-4 rounded-lg border-2 transition-all ${
                      isSelected ? 'border-[#FF6B00] bg-[#FFF3E8]' : 'border-gray-200 bg-white'
                    }`}
                  >
                    <button
                      onClick={() => {
                        setSelectedAddressId(addr.id);
                        setShowAddressSheet(false);
                      }}
                      className="w-full text-left"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-800">{addr.name}</span>
                          <span className="text-sm text-gray-600">{addr.phone}</span>
                          {addr.isDefault && (
                            <span className="px-2 py-0.5 bg-[#FF6B00] text-white text-xs rounded">默认</span>
                          )}
                        </div>
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                          isSelected ? 'bg-[#FF6B00] border-[#FF6B00]' : 'border-gray-300'
                        }`}>
                          {isSelected && <i className="ri-check-line text-white text-xs"></i>}
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 leading-relaxed">{addr.address}</p>
                    </button>
                    
                    {/* 编辑和删除按钮 */}
                    <div className="flex items-center gap-3 mt-3 pt-3 border-t border-gray-100">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditAddress(addr.id);
                        }}
                        className="flex-1 h-9 rounded-lg border border-gray-300 text-sm text-gray-700 font-medium flex items-center justify-center gap-1 hover:border-[#FF6B00] hover:text-[#FF6B00] transition-colors"
                      >
                        <i className="ri-edit-line text-base"></i>
                        编辑
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteAddress(addr.id);
                        }}
                        className="flex-1 h-9 rounded-lg border border-gray-300 text-sm text-gray-700 font-medium flex items-center justify-center gap-1 hover:border-red-400 hover:text-red-500 transition-colors"
                      >
                        <i className="ri-delete-bin-line text-base"></i>
                        删除
                      </button>
                    </div>
                  </div>
                );
              })}
              
              {/* 新增收货地址按钮 */}
              <button
                onClick={handleAddNewAddress}
                className="w-full mt-2 h-12 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center gap-2 text-gray-600 hover:border-[#FF6B00] hover:text-[#FF6B00] transition-colors"
              >
                <i className="ri-add-line text-lg"></i>
                <span className="text-sm font-medium">新增收货地址</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 优惠券选择抽屉 */}
      {showCouponSheet && (
        <div className="fixed inset-0 bg-black/50 z-50" onClick={() => setShowCouponSheet(false)}>
          <div
            className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl max-h-[70vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-gray-100 px-4 py-4 flex items-center justify-between">
              <h3 className="text-base font-medium text-gray-800">选择优惠券</h3>
              <button onClick={() => setShowCouponSheet(false)}>
                <i className="ri-close-line text-xl text-gray-600"></i>
              </button>
            </div>
            <div className="p-4">
              {coupons.map((coupon) => {
                const isAvailable = subtotal >= coupon.minAmount;
                const isSelected = selectedCouponId === coupon.id;
                return (
                  <button
                    key={coupon.id}
                    onClick={() => {
                      if (isAvailable) {
                        setSelectedCouponId(isSelected ? null : coupon.id);
                        setShowCouponSheet(false);
                      }
                    }}
                    disabled={!isAvailable}
                    className={`w-full mb-3 p-4 rounded-xl border-2 transition-all ${
                      isSelected
                        ? 'border-red-500 bg-red-50'
                        : isAvailable
                        ? 'border-gray-200 bg-white'
                        : 'border-gray-100 bg-gray-50 opacity-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="text-left">
                        <div className="text-lg font-bold text-red-500 mb-1">
                          {coupon.type === 'discount' 
                            ? `${(coupon.value * 10).toFixed(1)}折` 
                            : `¥${coupon.value}`}
                        </div>
                        <div className="text-xs text-gray-600 mb-1">{coupon.name}</div>
                        <div className="text-xs text-gray-500">满{coupon.minAmount}元可用</div>
                      </div>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        isSelected ? 'bg-red-500 border-red-500' : 'border-gray-300'
                      }`}>
                        {isSelected && <i className="ri-check-line text-white text-xs"></i>}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

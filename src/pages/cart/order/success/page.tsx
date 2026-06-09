
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { productApi } from '../../../../api';
import type { AppProductVo } from '../../../../types/backend';

export default function OrderSuccessPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [checked, setChecked] = useState(false);
  const [recommendProducts, setRecommendProducts] = useState<AppProductVo[]>([]);

  const orderNumber = location.state?.orderNumber || `ORD${Date.now()}`;
  const amount = Number(location.state?.amount || 0);
  const orderId = location.state?.orderId;

  const deliveryDate = new Date();
  deliveryDate.setDate(deliveryDate.getDate() + 3);
  const deliveryStr = `${deliveryDate.getMonth() + 1}月${deliveryDate.getDate()}日`;
  const paymentMethodLabel = useMemo(() => {
    const payMethod = String(location.state?.payMethod || '').toLowerCase();
    if (payMethod.includes('ali')) return '支付宝';
    if (payMethod.includes('balance')) return '余额支付';
    if (payMethod.includes('card')) return '银行卡';
    return '微信支付';
  }, [location.state]);

  useEffect(() => {
    const t = setTimeout(() => setChecked(true), 200);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    productApi.recommendations({
      scene: 'pay_success',
      pageNum: 1,
      pageSize: 6,
    }).then((result) => {
      setRecommendProducts(result.records || result.list || result.rows || []);
    }).catch(() => setRecommendProducts([]));
  }, []);

  const showToast = (msg: string) => {
    const el = document.createElement('div');
    el.className = 'fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gray-800/90 text-white px-6 py-3 rounded-lg text-sm z-[200]';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1800);
  };

  return (
    <div className="fixed inset-0 bg-[#F7F8FA] flex flex-col">
      {/* 顶部导航 */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-white" style={{ boxShadow: '0 1px 0 0 #F0F0F0' }}>
        <div className="flex items-center px-4 h-[52px]">
          <button
            className="w-9 h-9 flex items-center justify-center rounded-full bg-[#F5F5F5] active:opacity-70 flex-shrink-0"
            onClick={() => navigate('/')}
          >
            <i className="ri-arrow-left-s-line text-[#1A1A1A]" style={{ fontSize: '20px' }}></i>
          </button>
          <div className="flex-1 flex items-center justify-center">
            <span className="font-semibold text-[#1A1A1A] text-[17px]">支付结果</span>
          </div>
          <div className="w-9 h-9 flex-shrink-0"></div>
        </div>
      </div>

      <div
        className="flex-1 overflow-y-auto scrollbar-hide"
        style={{ paddingTop: '52px', paddingBottom: '80px', WebkitOverflowScrolling: 'touch' }}
      >
        {/* 成功状态区域 */}
        <div className="bg-white px-4 pt-10 pb-8 flex flex-col items-center">
          <div
            className="w-16 h-16 rounded-full border-[3px] border-[#00B96B] flex items-center justify-center mb-4 transition-all duration-500"
            style={{
              transform: checked ? 'scale(1)' : 'scale(0.5)',
              opacity: checked ? 1 : 0,
            }}
          >
            <i className="ri-check-line text-3xl text-[#00B96B]"></i>
          </div>
          <h1 className="text-lg font-bold text-[#1A1A1A] mb-1">支付成功</h1>
          <div className="flex items-baseline gap-0.5 mt-1">
            <span className="text-sm text-[#999]">¥</span>
            <span className="text-[28px] font-bold text-[#1A1A1A] leading-none">{amount.toFixed(2)}</span>
          </div>
        </div>

        {/* 订单信息 */}
        <div className="mx-4 mt-3 bg-white rounded-xl overflow-hidden">
          {[
            {
              label: '订单编号',
              value: (
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-[#1A1A1A]">{orderNumber}</span>
                  <button
                    onClick={() => { navigator.clipboard.writeText(orderNumber); showToast('已复制'); }}
                    className="text-[11px] text-[#FF6B00] border border-[#FF6B00] rounded px-1.5 py-[1px]"
                  >
                    复制
                  </button>
                </div>
              ),
            },
            {
              label: '支付方式',
              value: (
                <div className="flex items-center gap-1.5">
                  <i className="ri-wechat-pay-fill text-sm text-[#07C160]"></i>
                  <span className="text-xs text-[#1A1A1A]">{paymentMethodLabel}</span>
                </div>
              ),
            },
            {
              label: '预计送达',
              value: (
                <div className="flex items-center gap-1.5">
                  <i className="ri-truck-line text-sm text-[#FF6B00]"></i>
                  <span className="text-xs text-[#1A1A1A] font-medium">{deliveryStr} 前送达</span>
                </div>
              ),
            },
          ].map((row, idx) => (
            <div
              key={idx}
              className={`px-4 py-3.5 flex items-center justify-between ${idx < 2 ? 'border-b border-[#F5F5F5]' : ''}`}
            >
              <span className="text-xs text-[#999]">{row.label}</span>
              {row.value}
            </div>
          ))}
        </div>

        {/* 快捷操作 */}
        <div className="mx-4 mt-3 bg-white rounded-xl overflow-hidden">
          <div className="grid grid-cols-3 divide-x divide-[#F5F5F5]">
            {[
              { icon: 'ri-file-list-3-line', label: '查看订单', color: '#FF6B00', path: orderId ? `/orders/${orderId}` : '/orders' },
              { icon: 'ri-map-pin-line', label: '物流追踪', color: '#8B5CF6', path: orderId ? `/logistics/${orderId}` : '/orders' },
              { icon: 'ri-customer-service-2-line', label: '联系客服', color: '#07C160', path: '/service' },
            ].map((item) => (
              <button
                key={item.label}
                onClick={() => navigate(item.path)}
                className="flex flex-col items-center justify-center py-4 gap-1.5 active:bg-[#FAFAFA] transition-colors"
              >
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: `${item.color}12` }}
                >
                  <i className={`${item.icon} text-lg`} style={{ color: item.color }}></i>
                </div>
                <span className="text-[11px] text-[#666]">{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 猜你喜欢 */}
        <div className="mx-4 mt-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-[3px] h-3.5 bg-[#FF6B00] rounded-full"></div>
            <span className="text-sm font-semibold text-[#1A1A1A]">猜你喜欢</span>
          </div>
          {recommendProducts.length > 0 ? (
            <div className="flex gap-2.5 overflow-x-auto scrollbar-hide pb-1">
              {recommendProducts.map((p) => (
                <div
                  key={String(p.id)}
                  onClick={() => navigate(`/detail/${p.id}`)}
                  className="flex-shrink-0 w-[110px] bg-white rounded-xl overflow-hidden shadow-sm active:opacity-80 transition-opacity"
                >
                  <div className="w-full h-[110px] overflow-hidden bg-[#F9F9F9]">
                    <img src={p.mainImage || ''} alt={p.name} className="w-full h-full object-cover object-top" />
                  </div>
                  <div className="p-2">
                    <p className="text-[11px] text-[#1A1A1A] line-clamp-2 leading-[1.4] mb-1">{p.name}</p>
                    <p className="text-sm font-bold text-[#FF4D4F]">¥{Number(p.price || 0).toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl px-4 py-6 text-center text-xs text-[#999]">暂无推荐商品</div>
          )}
        </div>

        <div className="h-4"></div>
      </div>

      {/* 底部按钮 */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#F0F0F0] px-4 pt-3 pb-6">
        <div className="flex gap-3">
          <button
            onClick={() => navigate('/orders')}
            className="flex-1 h-11 rounded-full border border-[#E0E0E0] text-sm font-medium text-[#666] active:bg-[#F5F5F5] transition-colors"
          >
            查看订单
          </button>
          <button
            onClick={() => navigate('/')}
            className="flex-1 h-11 rounded-full text-white text-sm font-semibold active:opacity-90 transition-opacity bg-[#FF6B00]"
          >
            继续购物
          </button>
        </div>
      </div>
    </div>
  );
}

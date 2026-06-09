import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { paymentApi } from '../../../../api';

interface PaymentMethod {
  id: string;
  name: string;
  icon: string;
  iconColor: string;
  desc: string;
}

const paymentMethods: PaymentMethod[] = [
  { id: 'wechat', name: '微信支付', icon: 'ri-wechat-pay-fill', iconColor: '#07C160', desc: '推荐使用' },
  { id: 'alipay', name: '支付宝', icon: 'ri-alipay-fill', iconColor: '#1677FF', desc: '花呗/余额' },
  { id: 'bank', name: '银行卡支付', icon: 'ri-bank-card-fill', iconColor: '#FF6B00', desc: '储蓄卡/信用卡' },
];

export default function OrderPayPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const stateRaw = location.state || {};
  const amount: number = Number(stateRaw.amount) || 0;
  const orderNumber: string = stateRaw.orderNumber || '';
  const orderId = stateRaw.orderId;
  const initialPaymentId = stateRaw.paymentId;

  const [selectedMethod, setSelectedMethod] = useState('wechat');
  const [timeLeft, setTimeLeft] = useState(30 * 60);
  const [paying, setPaying] = useState(false);
  const [paymentId, setPaymentId] = useState<string | number | undefined>(initialPaymentId);

  useEffect(() => {
    if (!orderId) {
      // 没有订单 ID 说明直接访问了支付页，回购物车
      navigate('/cart', { replace: true });
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          navigate('/cart', { replace: true });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [amount, navigate]);

  useEffect(() => {
    if (!orderId || paymentId) return;
    paymentApi.create({ orderId, payMethod: selectedMethod })
      .then((payment) => setPaymentId(payment.id))
      .catch(() => setPaymentId(undefined));
  }, [orderId, paymentId, selectedMethod]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handlePay = async () => {
    setPaying(true);
    if (paymentId) {
      await paymentApi.simulatePay(paymentId);
    }
    setTimeout(() => {
      navigate('/order/success', {
        state: { orderNumber, orderId, paymentId, amount },
        replace: true,
      });
    }, 1500);
  };

  return (
    <div className="fixed inset-0 bg-[#F7F8FA] flex flex-col">
      {/* 顶部导航 */}
      <div className="fixed top-0 left-0 right-0 bg-white z-10 border-b border-[#F0F0F0]">
        <div className="flex items-center justify-between px-4 h-[52px]">
          <button onClick={() => navigate(-1)} className="w-8 h-8 flex items-center justify-center">
            <i className="ri-arrow-left-line text-xl text-[#1A1A1A]"></i>
          </button>
          <h1 className="text-base font-semibold text-[#1A1A1A]">收银台</h1>
          <div className="w-8"></div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide" style={{ paddingTop: '52px', paddingBottom: '80px', WebkitOverflowScrolling: 'touch' }}>
        {/* 支付金额区域 */}
        <div className="bg-white px-4 pt-8 pb-7 text-center">
          <p className="text-sm text-[#999] mb-2">需付金额（元）</p>
          <div className="flex items-end justify-center gap-1">
            <span className="text-2xl font-bold text-[#1A1A1A] mb-1">¥</span>
            <span className="text-5xl font-bold text-[#1A1A1A] leading-none">{amount.toFixed(2)}</span>
          </div>
          <div className="mt-4 inline-flex items-center gap-1.5 bg-[#FFF7F0] px-3 py-1.5 rounded-full">
            <div className="w-3.5 h-3.5 flex items-center justify-center">
              <i className="ri-time-line text-xs text-[#FF6B00]"></i>
            </div>
            <span className="text-xs text-[#FF6B00]">
              请在 <span className="font-semibold">{formatTime(timeLeft)}</span> 内完成支付
            </span>
          </div>
          {orderNumber && (
            <p className="mt-2 text-xs text-[#BFBFBF]">订单号：{orderNumber}</p>
          )}
        </div>

        {/* 支付方式 */}
        <div className="mt-3 bg-white px-4 py-4">
          <p className="text-sm font-semibold text-[#1A1A1A] mb-3">支付方式</p>
          <div className="space-y-2">
            {paymentMethods.map((method) => {
              const isSelected = selectedMethod === method.id;
              return (
                <div
                  key={method.id}
                  onClick={() => setSelectedMethod(method.id)}
                  className="flex items-center justify-between px-4 py-3.5 rounded-xl border transition-all cursor-pointer"
                  style={{
                    borderColor: isSelected ? '#FF6B00' : '#F0F0F0',
                    backgroundColor: isSelected ? '#FFF7F0' : '#FAFAFA',
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-white shadow-sm">
                      <i className={`${method.icon} text-2xl`} style={{ color: method.iconColor }}></i>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#1A1A1A]">{method.name}</p>
                      <p className="text-xs text-[#999] mt-0.5">{method.desc}</p>
                    </div>
                  </div>
                  <div
                    className="w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all"
                    style={{
                      borderColor: isSelected ? '#FF6B00' : '#D9D9D9',
                      backgroundColor: isSelected ? '#FF6B00' : 'transparent',
                    }}
                  >
                    {isSelected && <i className="ri-check-line text-[10px] text-white"></i>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 安全提示 */}
        <div className="mt-3 mx-4 flex items-center justify-center gap-1.5">
          <div className="w-3.5 h-3.5 flex items-center justify-center">
            <i className="ri-shield-check-line text-xs text-[#52C41A]"></i>
          </div>
          <span className="text-xs text-[#BFBFBF]">支付安全由银联·SSL加密保护</span>
        </div>
      </div>

      {/* 底部支付按钮 */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#F0F0F0] px-4 pt-3 pb-6">
        <button
          onClick={handlePay}
          disabled={paying}
          className="w-full h-12 rounded-full text-white text-base font-semibold transition-all active:opacity-90 flex items-center justify-center gap-2"
          style={{ backgroundColor: paying ? '#FFB37A' : '#FF6B00' }}
        >
          {paying ? (
            <>
              <i className="ri-loader-4-line animate-spin text-lg"></i>
              <span>支付中...</span>
            </>
          ) : (
            `确认支付 ¥${amount.toFixed(2)}`
          )}
        </button>
      </div>
    </div>
  );
}

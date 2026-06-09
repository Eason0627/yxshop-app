import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import SubPageNavbar from '../../../../components/feature/SubPageNavbar';
import { fulfillmentApi, orderApi } from '../../../../api';
import type { FulfillmentVo, OrderVo } from '../../../../types/backend';

// ── status config ─────────────────────────────────────────────────────────────
const statusConfig: Record<string, { text: string; color: string; icon: string; desc: string }> = {
  pending_payment: { text: '待付款',  color: '#FF7A45', icon: 'ri-wallet-3-line',       desc: '请尽快完成支付，超时订单将自动取消' },
  pending_shipment:{ text: '待发货',  color: '#FF6B00', icon: 'ri-truck-line',           desc: '商家正在准备您的商品，请耐心等待' },
  pending_receipt: { text: '待收货',  color: '#8B5CF6', icon: 'ri-inbox-unarchive-line', desc: '商品正在配送中，请注意查收' },
  pending_review:  { text: '待评价',  color: '#FAAD14', icon: 'ri-star-smile-line',      desc: '订单已收货，快来分享您的使用体验吧' },
  completed:       { text: '已完成',  color: '#00B96B', icon: 'ri-check-double-line',    desc: '订单已完成，感谢您的购买' },
  cancelled:       { text: '已取消',  color: '#999',    icon: 'ri-close-circle-line',    desc: '订单已取消' },
};

const displayStatusMap: Record<string, string> = {
  PendingPay: 'pending_payment', PendingPayment: 'pending_payment', Created: 'pending_payment',
  PendingShipment: 'pending_shipment', Paid: 'pending_shipment',
  PendingReceipt: 'pending_receipt', Shipped: 'pending_receipt',
  PendingReview: 'pending_review', Received: 'pending_review',
  Completed: 'completed', Cancelled: 'cancelled',
};

// ── logistics icon map ────────────────────────────────────────────────────────
const logisticsIconMap: Record<string, { icon: string; color: string }> = {
  Received:       { icon: 'ri-checkbox-circle-fill', color: '#00B96B' },
  Delivered:      { icon: 'ri-checkbox-circle-fill', color: '#00B96B' },
  OutForDelivery: { icon: 'ri-e-bike-2-fill',        color: '#FF6B00' },
  Arrived:        { icon: 'ri-map-pin-fill',          color: '#8B5CF6' },
  InTransit:      { icon: 'ri-truck-fill',            color: '#3B82F6' },
  Collected:      { icon: 'ri-hand-heart-fill',       color: '#14B8A6' },
  Shipped:        { icon: 'ri-store-2-fill',          color: '#F59E0B' },
};

// ── helpers ───────────────────────────────────────────────────────────────────
interface AddressSnapshot {
  receiverName?: string; phone?: string;
  province?: string; city?: string; district?: string; detail?: string;
  fullAddress?: string;
}
function parseAddress(v?: string): AddressSnapshot | null {
  if (!v) return null;
  try { return JSON.parse(v) as AddressSnapshot; } catch { return { address: v }; }
}

function fmtTraceTime(v?: string): { date: string; time: string } {
  if (!v) return { date: '', time: '' };
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return { date: '', time: v };
  return {
    date: `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
    time: `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`,
  };
}

const STRIPE_COLORS = ['#FF6B00','#FF9A3C','#FAAD14','#00B96B','#3B82F6','#8B5CF6','#FF6B00','#FF9A3C','#FAAD14','#00B96B'];

// ── main component ────────────────────────────────────────────────────────────
export default function OrderDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<OrderVo | null>(null);
  const [fulfillment, setFulfillment] = useState<FulfillmentVo | null>(null);
  const [logisticsExpanded, setLogisticsExpanded] = useState(false);

  const loadOrder = () => {
    if (!id) return;
    orderApi.detail(id).then(data => {
      setOrder(data);
      const mapped = displayStatusMap[data.orderStatus] || 'completed';
      if (['pending_receipt', 'pending_review', 'completed'].includes(mapped)) {
        fulfillmentApi.byOrder(data.orderId).then(setFulfillment).catch(() => {});
      }
    }).catch(() => setOrder(null));
  };

  useEffect(() => { loadOrder(); }, [id]);

  const showToast = (msg: string) => {
    const el = document.createElement('div');
    el.className = 'fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gray-800/90 text-white px-6 py-3 rounded-lg text-sm z-[200]';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1800);
  };

  const handleCancelOrder = async () => {
    if (!order) return;
    await orderApi.cancel(order.orderId, '用户主动取消');
    showToast('订单已取消'); loadOrder();
  };
  const handlePayOrder = () => {
    if (!order) return;
    navigate('/order/pay', { state: { orderNumber: order.orderNumber, orderId: order.orderId, amount: order.orderTotal, items: order.items } });
  };
  const handleConfirmReceipt = async () => {
    if (!order) return;
    await orderApi.confirmReceive(order.orderId);
    showToast('确认收货成功'); loadOrder();
  };
  const handleRemindShipment = async () => {
    if (!order) return;
    await orderApi.remindShipment(order.orderId);
    showToast('已提醒商家发货');
  };

  const status    = order ? displayStatusMap[order.orderStatus] || 'completed' : 'completed';
  const statusCfg = statusConfig[status] || statusConfig.completed;
  const address   = useMemo(() => parseAddress(order?.addressSnapshot), [order?.addressSnapshot]);
  const isActionable = status !== 'completed' && status !== 'cancelled';
  // 售后入口：已付款后任意状态均可（待发货/待收货只支持退款）
  const showAfterSales = ['pending_shipment', 'pending_receipt', 'pending_review', 'completed'].includes(status);
  // 传给申请页：未收货前只允许 RefundOnly
  const afterSalesOnlyRefund = status === 'pending_shipment' || status === 'pending_receipt';

  if (!order) {
    return (
      <div className="fixed inset-0 bg-[#F7F8FA] flex flex-col items-center justify-center">
        <i className="ri-file-unknow-line text-[64px] text-gray-200 mb-4" />
        <p className="text-sm text-gray-400 mb-6">订单不存在或加载失败</p>
        <button onClick={() => navigate('/orders')}
          className="h-10 px-6 rounded-full bg-[#FF6B00] text-white text-sm font-medium">
          返回订单列表
        </button>
      </div>
    );
  }

  const itemsTotal     = Number(order.goodsAmount ?? order.items.reduce((s, i) => s + Number(i.price || 0) * Number(i.quantity || 0), 0));
  const couponDiscount = Number(order.couponAmount || 0);
  const promoDiscount  = Number(order.activityDiscount || 0);
  const actualTotal    = Number(order.orderTotal || 0);

  // Traces — reverse to show newest first
  const traces = fulfillment?.traces ? [...fulfillment.traces].reverse() : [];
  const displayTraces = logisticsExpanded ? traces : traces.slice(0, 3);

  return (
    <div className="fixed inset-0 bg-[#F7F8FA] flex flex-col">
      <SubPageNavbar title="订单详情" />

      <div className="flex-1 overflow-y-auto scrollbar-hide"
        style={{ paddingTop: '52px', paddingBottom: isActionable ? '72px' : '20px', WebkitOverflowScrolling: 'touch' }}>

        {/* ── 收货地址（全宽，无圆角，底部彩条） ── */}
        {address && (
          <div className="bg-white overflow-hidden">
            <div className="px-4 py-3.5 flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                style={{ background: '#FF6B0012' }}>
                <i className="ri-map-pin-2-fill text-base text-[#FF6B00]" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[14px] font-semibold text-[#1A1A1A]">{address.receiverName || '收货人'}</span>
                  <span className="text-[13px] text-[#666]">{address.phone}</span>
                </div>
                <p className="text-[12px] text-[#999] leading-relaxed">
                  {[address.province, address.city, address.district, address.detail].filter(Boolean).join('') || address.fullAddress}
                </p>
              </div>
            </div>
            {/* 彩色分割条 */}
            <div className="h-[3px] flex">
              {STRIPE_COLORS.map((c, i) => <div key={i} className="flex-1 h-full" style={{ backgroundColor: c }} />)}
            </div>
          </div>
        )}

        {/* ── 店铺 + 商品 + 价格 ── */}
        <div className="mx-4 mt-3 bg-white rounded-2xl overflow-hidden shadow-sm">
          <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[#F5F5F5]">
            <i className="ri-store-2-line text-base text-[#FF6B00]" />
            <span className="flex-1 text-sm font-medium text-[#1A1A1A]">{order.shopName || '店铺'}</span>
            <i className="ri-arrow-right-s-line text-base text-[#C8C8C8]" />
          </div>

          <div className="px-4 py-3">
            {order.items.map((item) => (
              <div key={String(item.id)}
                onClick={() => navigate(`/detail/${item.productId}`)}
                className="flex gap-3 mb-3 last:mb-0 active:opacity-70 transition-opacity cursor-pointer">
                <div className="w-[72px] h-[72px] rounded-xl overflow-hidden bg-[#F5F5F5] flex-shrink-0">
                  {item.productImage
                    ? <img src={item.productImage} alt={item.productName} className="w-full h-full object-cover object-top" />
                    : <div className="w-full h-full flex items-center justify-center"><i className="ri-image-line text-xl text-[#C8C8C8]" /></div>}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-[13px] text-[#1A1A1A] font-medium mb-1.5 line-clamp-2 leading-[1.4]">{item.productName}</h4>
                  {item.specsText && (
                    <span className="inline-flex px-2 py-[3px] bg-[#F5F5F8] rounded text-[11px] text-[#666] mb-2">{item.specsText}</span>
                  )}
                  <div className="flex items-center justify-between">
                    <div className="flex items-baseline gap-0.5">
                      <span className="text-[11px] text-[#FF4D4F] font-semibold">¥</span>
                      <span className="text-base font-bold text-[#FF4D4F] leading-none">{Number(item.price || 0).toFixed(2)}</span>
                    </div>
                    <span className="text-xs text-[#999]">x{item.quantity}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="px-4 py-3 border-t border-[#F5F5F5] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#999]">商品总价</span>
              <span className="text-xs text-[#1A1A1A]">¥{itemsTotal.toFixed(2)}</span>
            </div>
            {couponDiscount > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#999]">优惠券</span>
                <span className="text-xs text-[#FF4D4F] font-medium">-¥{couponDiscount.toFixed(2)}</span>
              </div>
            )}
            {promoDiscount > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#999]">促销活动</span>
                <span className="text-xs text-[#FF4D4F] font-medium">-¥{promoDiscount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#999]">运费</span>
              <span className="text-xs text-[#00B96B] font-medium">免运费</span>
            </div>
            <div className="h-px bg-[#F5F5F5] my-1" />
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#1A1A1A] font-medium">实付金额</span>
              <div className="flex items-baseline gap-0.5">
                <span className="text-xs text-[#FF6B00] font-bold">¥</span>
                <span className="text-[18px] font-bold text-[#FF6B00] leading-none">{actualTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── 物流信息 ── */}
        {fulfillment && traces.length > 0 && (
          <div className="mx-4 mt-3 bg-white rounded-2xl overflow-hidden shadow-sm">
            <div className="px-4 pt-4 pb-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <i className="ri-truck-line text-base text-[#FF6B00]" />
                <span className="text-sm font-semibold text-[#1A1A1A]">物流信息</span>
              </div>
              {fulfillment.trackingNo && (
                <button
                  onClick={() => { navigator.clipboard?.writeText(fulfillment.trackingNo!); showToast('运单号已复制'); }}
                  className="flex items-center gap-1 active:opacity-70">
                  <span className="text-[11px] text-[#999]">{fulfillment.carrierName} {fulfillment.trackingNo}</span>
                  <i className="ri-file-copy-line text-xs text-[#FF6B00]" />
                </button>
              )}
            </div>

            <div className="px-4 pb-4">
              {displayTraces.map((trace, idx) => {
                const isFirst = idx === 0;
                const isLast  = idx === displayTraces.length - 1;
                const iconCfg = logisticsIconMap[trace.status || ''] || { icon: 'ri-circle-fill', color: '#D9D9D9' };
                const dt = fmtTraceTime(trace.traceTime);
                return (
                  <div key={String(trace.id)} className="flex gap-3 relative">
                    <div className="flex flex-col items-center flex-shrink-0 w-7">
                      {idx > 0 && <div className="w-[1.5px] flex-1 bg-[#E8E8E8]" style={{ minHeight: '4px' }} />}
                      {idx === 0 && <div className="flex-1" />}
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${isFirst ? 'shadow-sm' : ''}`}
                        style={{ backgroundColor: isFirst ? `${iconCfg.color}18` : '#F7F8FA' }}>
                        <i className={`${isFirst ? iconCfg.icon : 'ri-circle-fill'} ${isFirst ? 'text-sm' : 'text-[6px]'}`}
                          style={{ color: isFirst ? iconCfg.color : '#D0D0D0' }} />
                      </div>
                      {!isLast && <div className="w-[1.5px] flex-1 bg-[#E8E8E8]" style={{ minHeight: '8px' }} />}
                      {isLast && <div className="flex-1" />}
                    </div>
                    <div className={`flex-1 min-w-0 pt-0.5 ${isLast ? 'pb-0' : 'pb-5'}`}>
                      <p className={`text-[13px] leading-relaxed mb-1 ${isFirst ? 'text-[#1A1A1A] font-medium' : 'text-[#999]'}`}>
                        {trace.content}
                        {trace.location && <span className="text-[#C8C8C8]"> · {trace.location}</span>}
                      </p>
                      <span className={`text-[11px] ${isFirst ? 'text-[#999]' : 'text-[#C8C8C8]'}`}>
                        {dt.date} {dt.time}
                      </span>
                    </div>
                  </div>
                );
              })}

              {traces.length > 3 && (
                <button onClick={() => setLogisticsExpanded(!logisticsExpanded)}
                  className="w-full flex items-center justify-center gap-1 pt-3 mt-1 border-t border-[#F5F5F5] active:opacity-70">
                  <span className="text-xs text-[#999]">{logisticsExpanded ? '收起物流' : '查看全部物流'}</span>
                  <i className={`${logisticsExpanded ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'} text-sm text-[#999]`} />
                </button>
              )}
            </div>
          </div>
        )}

        {/* ── 订单信息 ── */}
        <div className="mx-4 mt-3 bg-white rounded-2xl overflow-hidden shadow-sm">
          <div className="px-4 py-3 border-b border-[#F5F5F5]">
            <h3 className="text-sm font-semibold text-[#1A1A1A]">订单信息</h3>
          </div>
          <div className="px-4 py-3 space-y-3">
            <InfoRow label="订单编号" value={order.orderNumber} copyable
              onCopy={() => { navigator.clipboard?.writeText(order.orderNumber); showToast('订单号已复制'); }} />
            <InfoRow label="下单时间" value={order.createTime || '-'} />
            <InfoRow label="订单状态" value={statusCfg.text} color={statusCfg.color} />
            {order.buyerRemark && <InfoRow label="买家备注" value={order.buyerRemark} />}
          </div>
        </div>

        {/* 售后 & 客服操作 */}
        <div className="mx-4 mt-3 grid grid-cols-2 gap-2">
          <button
            onClick={() => navigate('/service')}
            className="h-11 rounded-2xl border border-[#E8E8E8] bg-white text-sm text-[#1A1A1A] font-medium active:bg-[#F7F8FA] transition-colors flex items-center justify-center gap-1.5"
          >
            <i className="ri-customer-service-2-line text-base text-[#FF6B00]" />
            <span>联系客服</span>
          </button>
          {showAfterSales && (
            <button
              onClick={() => navigate('/after-sales/apply', { state: { order, onlyRefund: afterSalesOnlyRefund } })}
              className="h-11 rounded-2xl border border-[#FF6B00]/30 bg-[#FFF8F5] text-sm text-[#FF6B00] font-medium active:bg-[#FFE8D6] transition-colors flex items-center justify-center gap-1.5"
            >
              <i className="ri-refund-2-line text-base" />
              <span>申请售后</span>
            </button>
          )}
        </div>
        <div className="h-4" />
      </div>

      {/* ── 底部操作栏 ── */}
      {isActionable && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#F0F0F0] px-4 py-3 z-20"
          style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}>
          <div className="flex items-center justify-end gap-2">
            {status === 'pending_payment' && (
              <>
                <button onClick={handleCancelOrder}
                  className="h-9 px-5 rounded-full border border-[#E8E8E8] text-sm text-[#666] font-medium active:bg-[#F5F5F5]">
                  取消订单
                </button>
                <button onClick={handlePayOrder}
                  className="h-9 px-6 rounded-full bg-[#FF6B00] text-white text-sm font-medium active:opacity-90">
                  立即支付
                </button>
              </>
            )}
            {status === 'pending_shipment' && (
              <>
                <button
                  onClick={() => navigate('/after-sales/apply', { state: { order, onlyRefund: true } })}
                  className="h-9 px-4 rounded-full border border-[#FF6B00]/40 text-[#FF6B00] text-sm font-medium active:bg-[#FFF8F5]">
                  申请退款
                </button>
                <button onClick={handleRemindShipment}
                  className="h-9 px-5 rounded-full border border-[#E8E8E8] text-sm text-[#666] font-medium active:bg-[#F5F5F5]">
                  提醒发货
                </button>
              </>
            )}
            {status === 'pending_receipt' && (
              <>
                <button
                  onClick={() => navigate('/after-sales/apply', { state: { order, onlyRefund: true } })}
                  className="h-9 px-4 rounded-full border border-[#FF6B00]/40 text-[#FF6B00] text-sm font-medium active:bg-[#FFF8F5]">
                  申请退款
                </button>
                <button onClick={() => navigate(`/logistics/${order.orderId}`)}
                  className="h-9 px-4 rounded-full border border-[#E8E8E8] text-sm text-[#666] font-medium active:bg-[#F5F5F5]">
                  查看物流
                </button>
                <button onClick={handleConfirmReceipt}
                  className="h-9 px-5 rounded-full bg-[#FF6B00] text-white text-sm font-medium active:opacity-90">
                  确认收货
                </button>
              </>
            )}
            {status === 'pending_review' && (
              <>
                <button
                  onClick={() => navigate('/after-sales/apply', { state: { order, onlyRefund: false } })}
                  className="h-9 px-5 rounded-full border border-[#FF6B00]/40 text-[#FF6B00] text-sm font-medium active:bg-[#FFF8F5]"
                >
                  申请售后
                </button>
                <button
                  onClick={() => navigate(`/orders/${order.orderId}/review`)}
                  className="h-9 px-6 rounded-full bg-[#FF6B00] text-white text-sm font-medium active:opacity-90"
                >
                  立即评价
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function InfoRow({ label, value, color, copyable, onCopy }: {
  label: string; value: string; color?: string; copyable?: boolean; onCopy?: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-xs text-[#999] flex-shrink-0">{label}</span>
      <div className="flex items-center gap-1.5 min-w-0">
        <span className="text-xs text-right truncate" style={{ color: color || '#1A1A1A' }}>{value}</span>
        {copyable && (
          <button onClick={onCopy} className="flex-shrink-0 w-5 h-5 flex items-center justify-center active:opacity-60">
            <i className="ri-file-copy-line text-xs text-[#FF6B00]" />
          </button>
        )}
      </div>
    </div>
  );
}

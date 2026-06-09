import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import SubPageNavbar from '../../../components/feature/SubPageNavbar';
import { orderApi } from '../../../api';
import type { OrderVo } from '../../../types/backend';
import { pageRecords } from '../../../utils/backendMappers';

type OrderStatus = 'all' | 'pending_payment' | 'pending_shipment' | 'pending_receipt' | 'pending_review';

const statusTabs = [
  { key: 'all' as OrderStatus, label: '全部' },
  { key: 'pending_payment' as OrderStatus, label: '待付款' },
  { key: 'pending_shipment' as OrderStatus, label: '待发货' },
  { key: 'pending_receipt' as OrderStatus, label: '待收货' },
  { key: 'pending_review' as OrderStatus, label: '待评价' },
];

const statusQueryMap: Record<string, OrderStatus> = {
  pending_pay: 'pending_payment',
  pending_ship: 'pending_shipment',
  pending_receive: 'pending_receipt',
  pending_review: 'pending_review',
};

const backendStatusMap: Record<OrderStatus, string | undefined> = {
  all: undefined,
  pending_payment: 'PendingPay',
  pending_shipment: 'PendingShipment',
  pending_receipt: 'PendingReceipt',
  pending_review: 'PendingReview',
};

const displayStatusMap: Record<string, OrderStatus | 'completed' | 'cancelled'> = {
  PendingPay: 'pending_payment',
  PendingPayment: 'pending_payment',
  Created: 'pending_payment',
  PendingShipment: 'pending_shipment',
  Paid: 'pending_shipment',
  PendingReceipt: 'pending_receipt',
  Shipped: 'pending_receipt',
  PendingReview: 'pending_review',
  Received: 'pending_review',
  Completed: 'completed',
  Cancelled: 'cancelled',
};

const statusConfig: Record<string, { text: string; color: string; bg: string; icon: string }> = {
  pending_payment: { text: '待付款', color: '#FF7A45', bg: '#FF7A4515', icon: 'ri-wallet-3-line' },
  pending_shipment: { text: '待发货', color: '#FF6B00', bg: '#FF6B0015', icon: 'ri-truck-line' },
  pending_receipt: { text: '待收货', color: '#8B5CF6', bg: '#8B5CF615', icon: 'ri-inbox-unarchive-line' },
  pending_review: { text: '待评价', color: '#FAAD14', bg: '#FAAD1415', icon: 'ri-star-smile-line' },
  completed: { text: '已完成', color: '#00B96B', bg: '#00B96B15', icon: 'ri-check-double-line' },
  cancelled: { text: '已取消', color: '#999', bg: '#F5F5F5', icon: 'ri-close-circle-line' },
};

function displayStatus(order: OrderVo) {
  return displayStatusMap[order.orderStatus] || 'completed';
}

export default function OrdersPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeStatus, setActiveStatus] = useState<OrderStatus>(() => {
    const params = new URLSearchParams(location.search);
    const queryStatus = params.get('status');
    if (!queryStatus) return 'all';
    if (statusTabs.some((tab) => tab.key === queryStatus)) return queryStatus as OrderStatus;
    return statusQueryMap[queryStatus] || 'all';
  });
  const [searchKeyword, setSearchKeyword] = useState('');
  const [orders, setOrders] = useState<OrderVo[]>([]);

  const loadOrders = () => {
    orderApi.list({ pageNum: 1, pageSize: 50, orderStatus: backendStatusMap[activeStatus] })
      .then((page) => setOrders(pageRecords(page)))
      .catch(() => setOrders([]));
  };

  useEffect(() => {
    loadOrders();
  }, [activeStatus]);

  const filteredOrders = useMemo(() => {
    const kw = searchKeyword.trim().toLowerCase();
    if (!kw) return orders;
    return orders.filter((order) =>
      order.orderNumber.toLowerCase().includes(kw) ||
      order.items.some((item) => item.productName.toLowerCase().includes(kw))
    );
  }, [orders, searchKeyword]);

  const showToast = (msg: string) => {
    const el = document.createElement('div');
    el.className = 'fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gray-800/90 text-white px-6 py-3 rounded-xl text-sm z-[200]';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1800);
  };

  const handleCancelOrder = async (orderId: string) => {
    await orderApi.cancel(orderId, '用户主动取消');
    showToast('订单已取消');
    loadOrders();
  };

  const handlePayOrder = (order: OrderVo) => {
    navigate('/order/pay', { state: { orderNumber: order.orderNumber, orderId: order.orderId, amount: order.orderTotal, items: order.items } });
  };

  const handleConfirmReceipt = async (orderId: string) => {
    await orderApi.confirmReceive(orderId);
    showToast('确认收货成功');
    loadOrders();
  };

  const handleRemindShipment = async (orderId: string) => {
    await orderApi.remindShipment(orderId);
    showToast('已提醒商家发货');
  };

  return (
    <div className="fixed inset-0 bg-[#F7F8FA] flex flex-col">
      <SubPageNavbar title="我的订单" />

      <div className="fixed top-[52px] left-0 right-0 bg-white z-40" style={{ boxShadow: '0 1px 0 0 #F0F0F0' }}>
        <div className="px-4 py-2.5">
          <div className="flex items-center gap-2 h-9 px-3 rounded-xl bg-[#F5F6FA]">
            <i className="ri-search-line text-sm text-gray-400" />
            <input
              type="text"
              value={searchKeyword}
              onChange={(event) => setSearchKeyword(event.target.value)}
              placeholder="搜索商品名称或订单号"
              className="flex-1 bg-transparent text-sm text-gray-800 placeholder-gray-400 outline-none border-none"
            />
            {searchKeyword && (
              <button onClick={() => setSearchKeyword('')} className="w-4 h-4 flex items-center justify-center">
                <i className="ri-close-circle-fill text-sm text-gray-300" />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center px-4 overflow-x-auto scrollbar-hide border-t border-gray-100">
          {statusTabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveStatus(tab.key)}
              className={`flex-shrink-0 px-4 py-3 text-sm font-medium transition-colors relative ${activeStatus === tab.key ? 'text-[#FF6B00]' : 'text-gray-500'}`}
            >
              {tab.label}
              {activeStatus === tab.key && <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-[#FF6B00] rounded-full" />}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide px-4" style={{ paddingTop: '148px', paddingBottom: '16px', WebkitOverflowScrolling: 'touch' }}>
        {filteredOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center pt-20">
            <div className="w-20 h-20 flex items-center justify-center mb-4">
              <i className={`text-[64px] text-gray-200 ${searchKeyword ? 'ri-search-line' : 'ri-file-list-3-line'}`} />
            </div>
            <p className="text-sm text-gray-400">{searchKeyword ? `未找到与"${searchKeyword}"相关的订单` : '暂无订单'}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredOrders.map((order) => {
              const status = displayStatus(order);
              const cfg = statusConfig[status] || statusConfig.completed;
              return (
                <div key={String(order.orderId)} className="bg-white rounded-xl overflow-hidden shadow-sm" onClick={() => navigate(`/orders/${order.orderId}`)}>
                  <div className="px-4 py-3 border-b border-[#F7F8FA]">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-[#1A1A1A]">{order.shopName || '店铺'}</span>
                        <i className="ri-arrow-right-s-line text-sm text-[#C8C8C8]" />
                      </div>
                      <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg" style={{ background: cfg.bg }}>
                        <i className={`${cfg.icon} text-xs`} style={{ color: cfg.color }} />
                        <span className="text-xs font-medium" style={{ color: cfg.color }}>{cfg.text}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <i className="ri-file-text-line text-xs text-[#C8C8C8]" />
                      <span className="text-xs text-[#999]">{order.orderNumber}</span>
                    </div>
                  </div>

                  <div className="px-4 py-3 bg-white">
                    {order.items.map((item) => (
                      <div key={String(item.id)} onClick={(event) => { event.stopPropagation(); navigate(`/detail/${item.productId}`); }} className="flex gap-3 mb-3 last:mb-0 active:opacity-70 transition-opacity">
                        <div className="w-[72px] h-[72px] rounded-lg overflow-hidden bg-[#F5F5F5] flex-shrink-0">
                          {item.productImage ? <img src={item.productImage} alt={item.productName} className="w-full h-full object-cover object-top" /> : <div className="w-full h-full flex items-center justify-center text-[#C8C8C8]"><i className="ri-image-line text-xl" /></div>}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-[13px] text-[#1A1A1A] font-medium mb-1.5 line-clamp-2 leading-[1.4]">{item.productName}</h4>
                          {item.specsText && <span className="inline-flex items-center px-2 py-[3px] bg-[#F5F5F8] rounded-md text-[11px] text-[#666] mb-2">{item.specsText}</span>}
                          <div className="flex items-center justify-between">
                            <span className="text-[15px] font-bold text-[#FF4D4F]">¥{Number(item.price || 0).toFixed(2)}</span>
                            <span className="text-[12px] text-[#999]">x{item.quantity}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="px-4 py-3 bg-white border-t border-[#F0F0F0]">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs text-[#999]">{order.createTime}</span>
                      <div className="flex items-baseline gap-1">
                        <span className="text-xs text-[#666]">合计：</span>
                        <span className="text-[15px] font-bold text-[#FF4D4F]">¥{Number(order.orderTotal || 0).toFixed(2)}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      {status === 'pending_payment' && (
                        <>
                          <button onClick={(event) => { event.stopPropagation(); handleCancelOrder(String(order.orderId)); }} className="h-8 px-4 rounded-lg border border-[#E8E8E8] text-xs text-[#666] font-medium active:bg-[#F5F5F5] transition-colors">取消订单</button>
                          <button onClick={(event) => { event.stopPropagation(); handlePayOrder(order); }} className="h-8 px-4 rounded-lg bg-[#FF6B00] text-white text-xs font-medium active:opacity-90 transition-opacity">去付款</button>
                        </>
                      )}
                      {status === 'pending_shipment' && (
                        <button onClick={(event) => { event.stopPropagation(); handleRemindShipment(String(order.orderId)); }} className="h-8 px-4 rounded-lg border border-[#E8E8E8] text-xs text-[#666] font-medium active:bg-[#F5F5F5] transition-colors">提醒发货</button>
                      )}
                      {status === 'pending_receipt' && (
                        <button onClick={(event) => { event.stopPropagation(); handleConfirmReceipt(String(order.orderId)); }} className="h-8 px-4 rounded-lg bg-[#FF6B00] text-white text-xs font-medium active:opacity-90 transition-opacity">确认收货</button>
                      )}
                      {status === 'pending_review' && (
                        <button onClick={(event) => { event.stopPropagation(); navigate(`/orders/${order.orderId}/review`); }} className="h-8 px-4 rounded-lg bg-[#FF6B00] text-white text-xs font-medium active:opacity-90 transition-opacity">去评价</button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

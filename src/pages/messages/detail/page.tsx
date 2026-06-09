import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import SubPageNavbar from '../../../components/feature/SubPageNavbar';
import { notificationApi, orderApi } from '../../../api';
import type { NotificationVo, OrderVo } from '../../../types/backend';

const BIZ_META: Record<string, { name: string; avatar: string; tag: string; tagColor: string; tagBg: string }> = {
  SYSTEM:    { name: '系统通知', avatar: '/api/static/images/msg1.jpg', tag: '系统',  tagColor: '#FF6B00', tagBg: '#FFF3E8' },
  LOGISTICS: { name: '物流助手', avatar: '/api/static/images/msg3.jpg', tag: '物流',  tagColor: '#00B578', tagBg: '#E8FAF3' },
  ORDER:     { name: '订单消息', avatar: '/api/static/images/msg5.jpg', tag: '订单',  tagColor: '#1677FF', tagBg: '#EEF5FF' },
  MARKETING: { name: '活动推荐', avatar: '/api/static/images/msg4.jpg', tag: '活动',  tagColor: '#FF4D88', tagBg: '#FFF0F5' },
  ANNOUNCE:  { name: '平台公告', avatar: '/api/static/images/msg8.jpg', tag: '公告',  tagColor: '#7B61FF', tagBg: '#F3F0FF' },
};
const getMeta = (bizType?: string) => BIZ_META[(bizType || '').toUpperCase()] ?? BIZ_META['SYSTEM'];

function formatDateTime(value?: string | null) {
  if (!value) return '';
  const d = new Date(value.replace('T', ' '));
  if (Number.isNaN(d.getTime())) return value;
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

// ── 订单状态流转步骤定义 ──────────────────────────────────────────

interface StatusStep {
  key: string;
  label: string;       // 步骤标题
  desc: string;        // 状态说明
  time: string | null; // 发生时间
  extra?: string;      // 额外信息（如物流单号）
  color: string;
  iconClass: string;
}

function buildOrderTimeline(order: OrderVo): StatusStep[] {
  const steps: StatusStep[] = [];

  // 1. 订单创建
  steps.push({
    key: 'created',
    label: '提交订单',
    desc: '订单已创建，等待买家付款',
    time: order.createTime ?? null,
    color: '#999',
    iconClass: 'ri-shopping-cart-2-line',
  });

  if (order.orderStatus === 'Cancelled') {
    // 取消路径
    steps.push({
      key: 'cancelled',
      label: '订单取消',
      desc: '订单已取消',
      time: order.cancelledAt ?? null,
      color: '#FF4D4F',
      iconClass: 'ri-close-circle-line',
    });
    return steps;
  }

  // 2. 支付成功
  if (order.paidAt || ['Paid','Shipped','PendingReview','Completed'].includes(order.orderStatus)) {
    steps.push({
      key: 'paid',
      label: '支付成功',
      desc: '订单已付款，等待商家发货',
      time: order.paidAt ?? null,
      color: '#FF6B00',
      iconClass: 'ri-bank-card-line',
    });
  }

  // 3. 商家发货
  if (order.shippedAt || ['Shipped','PendingReview','Completed'].includes(order.orderStatus)) {
    const extra = order.shippingCompany && order.trackingNo
      ? `${order.shippingCompany}  单号：${order.trackingNo}`
      : undefined;
    steps.push({
      key: 'shipped',
      label: '商家发货',
      desc: '商品已出库，正在配送中',
      time: order.shippedAt ?? null,
      extra,
      color: '#1677FF',
      iconClass: 'ri-truck-line',
    });
  }

  // 4. 确认收货
  if (order.confirmedAt || ['PendingReview','Completed'].includes(order.orderStatus)) {
    steps.push({
      key: 'confirmed',
      label: '确认收货',
      desc: '买家已确认收货，请评价商品',
      time: order.confirmedAt ?? null,
      color: '#00B578',
      iconClass: 'ri-checkbox-circle-line',
    });
  }

  return steps;
}

export default function MessageDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const bizIdParam = searchParams.get('bizId');
  const navigate = useNavigate();

  const [detail, setDetail]             = useState<NotificationVo | null>(null);
  const [order,   setOrder]             = useState<OrderVo | null>(null);
  const [loadingOrder, setLoadingOrder] = useState(false);
  const [loading, setLoading]           = useState(true);

  // 加载主通知
  useEffect(() => {
    if (!id) return;
    setLoading(true);
    const fetch = async () => {
      let item: NotificationVo | null = null;
      try {
        item = await notificationApi.getById(id);
      } catch {
        const list = await notificationApi.list().catch(() => []);
        item = list.find(n => String(n.id) === id) || null;
      }
      setDetail(item);
      if (item?.readStatus === 0) notificationApi.read(id).catch(() => undefined);
    };
    fetch().catch(() => setDetail(null)).finally(() => setLoading(false));
  }, [id]);

  // ORDER 通知：用 bizId 直接查订单详情
  useEffect(() => {
    const targetBizId = bizIdParam || (detail?.bizId ? String(detail.bizId) : null);
    if (!targetBizId) return;
    const bizType = (detail?.bizType || '').toUpperCase();
    if (bizType !== 'ORDER' && !bizIdParam) return;

    setLoadingOrder(true);
    orderApi.detail(targetBizId)
      .then((o: OrderVo) => setOrder(o ?? null))
      .catch(() => setOrder(null))
      .finally(() => setLoadingOrder(false));
  }, [detail, bizIdParam]);

  if (loading) {
    return (
      <div className="fixed inset-0 flex flex-col bg-[#F7F7F7]">
        <SubPageNavbar title="消息详情" />
        <div className="flex-1 flex items-center justify-center pt-[52px]">
          <i className="ri-loader-4-line text-3xl text-[#FF6B00] animate-spin" />
        </div>
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="fixed inset-0 flex flex-col bg-[#F7F7F7]">
        <SubPageNavbar title="消息详情" />
        <div className="flex-1 flex items-center justify-center flex-col gap-3 pt-[52px]">
          <i className="ri-message-3-line text-5xl text-[#DDD]" />
          <p className="text-sm text-[#999]">消息不存在</p>
        </div>
      </div>
    );
  }

  const meta    = getMeta(detail.bizType);
  const bizType = (detail.bizType || '').toUpperCase();
  const isOrder = bizType === 'ORDER';

  // 构建状态流转时间线
  const timeline = isOrder && order ? buildOrderTimeline(order) : [];
  // 当前激活步骤（最后一个有时间的步骤，或最后一步）
  const activeIdx = (() => {
    let last = 0;
    for (let i = 0; i < timeline.length; i++) {
      if (timeline[i].time) last = i;
    }
    return last;
  })();

  return (
    <div className="fixed inset-0 flex flex-col bg-[#F7F7F7]">
      <SubPageNavbar title="消息详情" />

      <div className="flex-1 overflow-y-auto scrollbar-hide" style={{ paddingTop: '52px', paddingBottom: 'env(safe-area-inset-bottom, 16px)' }}>

        {/* ── 发送方头部 ── */}
        <div className="mx-4 mt-4 bg-white rounded-2xl px-4 py-3.5 flex items-center gap-3" style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          <img src={meta.avatar} alt={meta.name} className="w-11 h-11 rounded-full object-cover flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-[#1A1A1A]">{meta.name}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full font-medium" style={{ background: meta.tagBg, color: meta.tagColor }}>
                {meta.tag}
              </span>
            </div>
            <span className="text-[11px] text-[#BBB]">{formatDateTime(detail.createdAt)}</span>
          </div>
        </div>

        {/* ── ORDER 类型：状态流转时间线 ── */}
        {isOrder && (
          <div className="mx-4 mt-3 bg-white rounded-2xl overflow-hidden" style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
            <div className="flex items-center gap-2 px-4 pt-3.5 pb-2.5 border-b border-[#F5F5F5]">
              <i className="ri-route-line text-sm text-[#1677FF]" />
              <span className="text-[13px] font-semibold text-[#1A1A1A]">订单状态流转</span>
            </div>

            {loadingOrder ? (
              <div className="flex items-center justify-center py-8">
                <i className="ri-loader-4-line text-[#FF6B00] text-xl animate-spin" />
              </div>
            ) : timeline.length > 0 ? (
              <div className="px-4 py-3">
                {timeline.map((step, idx) => {
                  const isActive   = idx === activeIdx;
                  const isDone     = idx < activeIdx;
                  const isCancelled = step.key === 'cancelled';

                  const dotColor = isCancelled
                    ? '#FF4D4F'
                    : isActive
                    ? step.color
                    : isDone
                    ? '#00B578'
                    : '#D0D0D0';

                  const lineColor = isDone ? '#00B578' : '#E8E8E8';
                  const textColor = (isActive || isCancelled) ? '#1A1A1A' : isDone ? '#555' : '#BBB';

                  return (
                    <div key={step.key} className="flex gap-3">
                      {/* 时间轴 */}
                      <div className="flex flex-col items-center flex-shrink-0">
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                          style={{
                            background: (isActive || isCancelled || isDone) ? `${dotColor}18` : '#F5F5F5',
                            border: `2px solid ${dotColor}`,
                          }}
                        >
                          <i className={`${step.iconClass} text-sm`} style={{ color: dotColor }} />
                        </div>
                        {idx < timeline.length - 1 && (
                          <div className="w-px flex-1 mt-1 min-h-[24px]" style={{ background: lineColor }} />
                        )}
                      </div>

                      {/* 内容 */}
                      <div className="flex-1 pb-4 pt-0.5">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span
                            className="text-[13px] font-semibold"
                            style={{ color: textColor }}
                          >
                            {step.label}
                          </span>
                          {isActive && (
                            <span
                              className="text-[10px] px-1.5 py-0.5 rounded-full font-medium text-white"
                              style={{ background: isCancelled ? '#FF4D4F' : step.color }}
                            >
                              当前
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] mb-0.5" style={{ color: isDone || isActive ? '#888' : '#CCC' }}>{step.desc}</p>
                        {step.extra && (
                          <p className="text-[11px] text-[#1677FF] font-medium mt-0.5">{step.extra}</p>
                        )}
                        {step.time ? (
                          <p className="text-[10px] text-[#BBB] mt-0.5">{formatDateTime(step.time)}</p>
                        ) : (
                          <p className="text-[10px] text-[#D0D0D0] mt-0.5">等待中…</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* 订单加载失败时退回到通知原文 */
              <div className="px-4 py-4">
                <p className="text-[13px] text-[#555] leading-relaxed">{detail.content}</p>
              </div>
            )}
          </div>
        )}

        {/* ── 非 ORDER 类型：通知原文 ── */}
        {!isOrder && (
          <div className="mx-4 mt-3 bg-white rounded-2xl overflow-hidden" style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
            <div className="px-4 pt-3 pb-4">
              <div className="text-[11px] text-[#BBBBBB] mb-2">{formatDateTime(detail.createdAt)}</div>
              <h2 className="text-base font-bold text-[#1A1A1A] leading-snug mb-2">{detail.title}</h2>
              <p className="text-sm text-[#555] leading-relaxed whitespace-pre-wrap">{detail.content}</p>
            </div>
          </div>
        )}

        {/* ── ORDER 类型：关联订单卡片 ── */}
        {isOrder && (
          <div className="mx-4 mt-3 bg-white rounded-2xl overflow-hidden" style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
            <div className="flex items-center gap-2 px-4 pt-3.5 pb-2.5 border-b border-[#F5F5F5]">
              <i className="ri-shopping-bag-3-line text-sm text-[#FF6B00]" />
              <span className="text-[13px] font-semibold text-[#1A1A1A]">关联订单</span>
            </div>

            {loadingOrder ? (
              <div className="flex items-center justify-center py-6">
                <i className="ri-loader-4-line text-[#FF6B00] text-xl animate-spin" />
              </div>
            ) : order ? (
              <div className="px-4 py-3">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] text-[#999] font-mono">{order.orderNumber}</span>
                  <span className="text-[11px] font-semibold" style={{ color: order.orderStatus === 'Cancelled' ? '#FF4D4F' : '#FF6B00' }}>
                    {{
                      PendingPay:    '待付款',
                      Paid:          '待发货',
                      Shipped:       '待收货',
                      PendingReview: '待评价',
                      Completed:     '已完成',
                      Cancelled:     '已取消',
                    }[order.orderStatus] ?? order.orderStatus}
                  </span>
                </div>
                {order.items?.slice(0, 2).map(item => (
                  <div key={String(item.id)} className="flex items-center gap-3 mb-3">
                    <div className="w-[52px] h-[52px] rounded-lg overflow-hidden bg-[#F5F5F5] flex-shrink-0">
                      {item.productImage
                        ? <img src={item.productImage} alt={item.productName} className="w-full h-full object-cover object-top" />
                        : <i className="ri-image-line text-xl text-[#C8C8C8] flex w-full h-full items-center justify-center" />
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] text-[#1A1A1A] font-medium line-clamp-2 leading-[1.4] mb-1">{item.productName}</p>
                      {item.specsText && (
                        <span className="text-[10px] text-[#999] bg-[#F5F5F5] px-1.5 py-0.5 rounded">{item.specsText}</span>
                      )}
                    </div>
                    <div className="flex-shrink-0 text-right">
                      <div className="text-[13px] font-semibold text-[#FF4D4F]">¥{Number(item.price || 0).toFixed(2)}</div>
                      <div className="text-[11px] text-[#999]">x{item.quantity}</div>
                    </div>
                  </div>
                ))}
                {(order.items?.length || 0) > 2 && (
                  <p className="text-[11px] text-[#999] text-center mb-2">共 {order.items.length} 件商品</p>
                )}
                <div className="flex items-center justify-between pt-2 border-t border-[#F5F5F5]">
                  <span className="text-[12px] text-[#999]">实付金额</span>
                  <span className="text-[14px] font-bold text-[#FF6B00]">¥{Number(order.orderTotal || 0).toFixed(2)}</span>
                </div>
              </div>
            ) : null}
          </div>
        )}

        {/* ── 操作按钮 ── */}
        <div className="mx-4 mt-4 mb-4">
          {(bizType === 'ORDER' || bizType === 'PAYMENT') && (
            <button
              onClick={() => order ? navigate(`/orders/${order.orderId}`) : navigate('/orders')}
              className="w-full h-11 rounded-2xl text-sm font-semibold text-white active:opacity-80"
              style={{ background: 'linear-gradient(135deg, #FF8C00, #FF6B00)' }}
            >
              查看订单
            </button>
          )}
          {bizType === 'LOGISTICS' && (
            <button onClick={() => navigate('/orders')}
              className="w-full h-11 rounded-2xl text-sm font-semibold text-white active:opacity-80"
              style={{ background: 'linear-gradient(135deg, #00B578, #00A36C)' }}>
              查看物流
            </button>
          )}
          {bizType === 'MARKETING' && (
            <div className="flex flex-col gap-2.5">
              <button onClick={() => navigate('/activity')}
                className="w-full h-11 rounded-2xl text-sm font-semibold text-white active:opacity-80"
                style={{ background: 'linear-gradient(135deg, #FF4D88, #FF1A6D)' }}>
                立即参与活动
              </button>
              <button onClick={() => navigate('/coupon-center')}
                className="w-full h-11 rounded-2xl text-sm font-semibold border border-[#FF4D88] text-[#FF4D88] bg-white active:bg-[#FFF0F5]">
                领取优惠券
              </button>
            </div>
          )}
          {(bizType === 'ANNOUNCE' || bizType === 'SYSTEM') && (
            <button onClick={() => navigate('/')}
              className="w-full h-11 rounded-2xl text-sm font-semibold text-white active:opacity-80"
              style={{ background: 'linear-gradient(135deg, #7B61FF, #5B41DF)' }}>
              返回首页
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

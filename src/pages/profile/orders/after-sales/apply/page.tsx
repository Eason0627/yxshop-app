/**
 * 申请售后页面
 * Route: /after-sales/apply?orderId=xxx
 * State (location.state): { order: OrderVo }
 */
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import SubPageNavbar from '../../../../../components/feature/SubPageNavbar';
import { afterSalesApi } from '../../../../../api';
import type { OrderVo, OrderItemVo, AfterSalesType } from '../../../../../types/backend';

// ── 常量定义 ─────────────────────────────────────────────────────────────────
const TYPE_OPTIONS: { value: AfterSalesType; label: string; icon: string; desc: string }[] = [
  {
    value: 'RefundOnly',
    label: '仅退款',
    icon: 'ri-refund-2-line',
    desc: '无需退货，仅申请退款',
  },
  {
    value: 'ReturnRefund',
    label: '退货退款',
    icon: 'ri-arrow-go-back-line',
    desc: '将商品寄回，退还货款',
  },
  {
    value: 'Exchange',
    label: '换货',
    icon: 'ri-exchange-line',
    desc: '寄回后重新发货',
  },
];

const REASON_OPTIONS = [
  '商品质量问题',
  '商品与描述不符',
  '商品损坏/破损',
  '收到错误商品',
  '尺寸/规格问题',
  '不喜欢/不需要了',
  '其他',
];

// ── 主组件 ───────────────────────────────────────────────────────────────────
export default function AfterSalesApplyPage() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const order: OrderVo | undefined  = (location.state as any)?.order;
  // 未收货前只能选"仅退款"
  const onlyRefund: boolean = !!(location.state as any)?.onlyRefund;

  // ── 步骤状态 ─────────────────────────────────────────────────────────────
  const [selectedItem,  setSelectedItem]  = useState<OrderItemVo | null>(null);
  const [selectedType,  setSelectedType]  = useState<AfterSalesType | null>(onlyRefund ? 'RefundOnly' : null);
  const [quantity,      setQuantity]      = useState(1);
  const [selectedReason,setSelectedReason]= useState('');
  const [description,   setDescription]  = useState('');
  const [submitting,    setSubmitting]    = useState(false);

  // 当选中商品时重置数量到最大值（不超过已购数量）
  const handleSelectItem = (item: OrderItemVo) => {
    setSelectedItem(item);
    setQuantity(1);
  };

  const maxQty = selectedItem ? Number(selectedItem.quantity || 1) : 1;

  const canSubmit =
    !!selectedItem &&
    !!selectedType &&
    !!selectedReason;

  const showToast = (msg: string, success = true) => {
    const el = document.createElement('div');
    el.className = `fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[200] px-5 py-2.5 rounded-xl text-white text-[13px] pointer-events-none ${
      success ? 'bg-black/70' : 'bg-[#FF4D4F]/90'
    }`;
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1800);
  };

  const handleSubmit = async () => {
    if (!canSubmit || !order || !selectedItem || !selectedType) return;
    setSubmitting(true);
    try {
      await afterSalesApi.apply({
        orderId:     order.orderId,
        orderItemId: selectedItem.id,
        type:        selectedType,
        quantity,
        reason:      selectedReason,
        description: description.trim() || undefined,
      });
      showToast('申请已提交，等待商家处理');
      setTimeout(() => navigate(`/orders/${order.orderId}`, { replace: true }), 1500);
    } catch {
      showToast('提交失败，请稍后重试', false);
    } finally {
      setSubmitting(false);
    }
  };

  if (!order) {
    return (
      <div className="fixed inset-0 bg-[#F7F8FA] flex flex-col items-center justify-center gap-4">
        <i className="ri-error-warning-line text-5xl text-[#FF4D4F]" />
        <p className="text-sm text-[#999]">订单信息加载失败，请返回重试</p>
        <button
          onClick={() => navigate(-1)}
          className="h-10 px-6 bg-[#FF6B00] text-white text-sm rounded-full"
        >
          返回
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-[#F7F8FA] flex flex-col">
      <SubPageNavbar title="申请售后" />

      <div
        className="flex-1 overflow-y-auto scrollbar-hide"
        style={{ paddingTop: '52px', paddingBottom: '80px' }}
      >
        {/* ── Step 1：选择商品 ── */}
        <Section title="选择售后商品" step={1}>
          <div className="space-y-3">
            {order.items.map((item) => {
              const isSelected = selectedItem?.id === item.id;
              return (
                <button
                  key={String(item.id)}
                  onClick={() => handleSelectItem(item)}
                  className={`w-full flex items-center gap-3 p-3 rounded-2xl border-2 text-left transition-all ${
                    isSelected
                      ? 'border-[#FF6B00] bg-[#FFF8F5]'
                      : 'border-transparent bg-white'
                  }`}
                >
                  {/* 单选圆圈 */}
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                      isSelected ? 'border-[#FF6B00] bg-[#FF6B00]' : 'border-[#D9D9D9]'
                    }`}
                  >
                    {isSelected && <i className="ri-check-line text-[10px] text-white" />}
                  </div>
                  {/* 商品图 */}
                  <div className="w-[56px] h-[56px] rounded-xl overflow-hidden bg-[#F5F5F5] flex-shrink-0">
                    {item.productImage
                      ? <img src={item.productImage} alt={item.productName} className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center">
                          <i className="ri-image-line text-lg text-[#C8C8C8]" />
                        </div>}
                  </div>
                  {/* 商品信息 */}
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] text-[#1A1A1A] font-medium leading-[1.4] line-clamp-2 mb-1">
                      {item.productName}
                    </p>
                    {item.specsText && (
                      <span className="text-[11px] text-[#999] bg-[#F5F5F5] px-1.5 py-0.5 rounded">
                        {item.specsText}
                      </span>
                    )}
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-[13px] font-semibold text-[#FF4D4F]">
                        ¥{Number(item.price || 0).toFixed(2)}
                      </span>
                      <span className="text-[11px] text-[#999]">x{item.quantity}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </Section>

        {/* ── Step 2：选择售后类型 ── */}
        <Section title="申请类型" step={2}>
          {onlyRefund && (
            <p className="text-[11px] text-[#FF7A45] bg-[#FFF8F0] rounded-xl px-3 py-2 mb-3">
              商品尚未签收，当前仅支持申请退款
            </p>
          )}
          <div className="grid grid-cols-3 gap-2">
            {TYPE_OPTIONS.filter(opt => !onlyRefund || opt.value === 'RefundOnly').map((opt) => {
              const isSelected = selectedType === opt.value;
              return (
                <button
                  key={opt.value}
                  onClick={() => setSelectedType(opt.value)}
                  className={`flex flex-col items-center gap-1.5 py-3 px-2 rounded-2xl border-2 transition-all ${
                    isSelected
                      ? 'border-[#FF6B00] bg-[#FFF8F5]'
                      : 'border-[#F0F0F0] bg-white'
                  }`}
                >
                  <i
                    className={`${opt.icon} text-xl transition-colors`}
                    style={{ color: isSelected ? '#FF6B00' : '#999' }}
                  />
                  <span
                    className={`text-[12px] font-semibold ${isSelected ? 'text-[#FF6B00]' : 'text-[#1A1A1A]'}`}
                  >
                    {opt.label}
                  </span>
                  <span className="text-[10px] text-[#999] text-center leading-[1.3]">
                    {opt.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </Section>

        {/* ── Step 3：申请数量 ── */}
        {selectedItem && (
          <Section title="申请数量" step={3}>
            <div className="flex items-center gap-4">
              <span className="text-[13px] text-[#999]">数量</span>
              <div className="flex items-center gap-3 ml-auto">
                <button
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  className="w-8 h-8 rounded-full border border-[#E8E8E8] flex items-center justify-center active:bg-[#F5F5F5] disabled:opacity-30"
                >
                  <i className="ri-subtract-line text-sm text-[#666]" />
                </button>
                <span className="text-[15px] font-semibold text-[#1A1A1A] w-6 text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(q => Math.min(maxQty, q + 1))}
                  disabled={quantity >= maxQty}
                  className="w-8 h-8 rounded-full border border-[#E8E8E8] flex items-center justify-center active:bg-[#F5F5F5] disabled:opacity-30"
                >
                  <i className="ri-add-line text-sm text-[#666]" />
                </button>
              </div>
              <span className="text-[12px] text-[#C8C8C8]">最多 {maxQty} 件</span>
            </div>
          </Section>
        )}

        {/* ── Step 4：原因 ── */}
        <Section title="退货原因" step={selectedItem ? 4 : 3}>
          <div className="flex flex-wrap gap-2">
            {REASON_OPTIONS.map((r) => {
              const isSelected = selectedReason === r;
              return (
                <button
                  key={r}
                  onClick={() => setSelectedReason(r)}
                  className={`px-3 py-1.5 rounded-full text-[12px] border transition-all ${
                    isSelected
                      ? 'border-[#FF6B00] bg-[#FF6B00] text-white'
                      : 'border-[#E8E8E8] bg-white text-[#666]'
                  }`}
                >
                  {r}
                </button>
              );
            })}
          </div>
        </Section>

        {/* ── Step 5：补充说明 ── */}
        <Section title="补充说明（选填）" step={selectedItem ? 5 : 4}>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="请描述问题详情，有助于更快处理..."
            maxLength={300}
            rows={3}
            className="w-full bg-[#F7F8FA] rounded-xl px-4 py-3 text-[13px] text-[#1A1A1A] outline-none resize-none leading-relaxed"
          />
          <div className="text-right text-[11px] text-[#C8C8C8] mt-1">
            {description.length}/300
          </div>
        </Section>
      </div>

      {/* ── 底部提交 ── */}
      <div
        className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#F0F0F0] px-4 py-3 z-20"
        style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}
      >
        {/* 当前选中摘要 */}
        {(selectedItem || selectedType) && (
          <div className="flex items-center gap-2 mb-2.5 text-[11px] text-[#999]">
            {selectedItem && (
              <span className="truncate max-w-[120px] text-[#666]">{selectedItem.productName}</span>
            )}
            {selectedItem && selectedType && <span>·</span>}
            {selectedType && (
              <span className="text-[#FF6B00] font-medium">
                {TYPE_OPTIONS.find(o => o.value === selectedType)?.label}
              </span>
            )}
            {selectedReason && <span>·</span>}
            {selectedReason && <span>{selectedReason}</span>}
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={!canSubmit || submitting}
          className={`w-full h-12 rounded-2xl text-[15px] font-semibold flex items-center justify-center gap-2 transition-all ${
            canSubmit && !submitting
              ? 'bg-[#FF6B00] text-white active:opacity-90'
              : 'bg-[#F5F5F5] text-[#C8C8C8] cursor-not-allowed'
          }`}
        >
          {submitting ? (
            <><i className="ri-loader-4-line animate-spin text-base" /> 提交中...</>
          ) : '提交申请'}
        </button>
      </div>
    </div>
  );
}

// ── Section 卡片组件 ──────────────────────────────────────────────────────────
function Section({
  title, step, children,
}: {
  title: string;
  step: number;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-4 mt-3 bg-white rounded-2xl overflow-hidden shadow-sm">
      <div className="px-4 py-3 border-b border-[#F5F5F5] flex items-center gap-2">
        <div className="w-5 h-5 rounded-full bg-[#FF6B00] flex items-center justify-center flex-shrink-0">
          <span className="text-[10px] font-bold text-white">{step}</span>
        </div>
        <h3 className="text-[14px] font-semibold text-[#1A1A1A]">{title}</h3>
      </div>
      <div className="px-4 py-4">{children}</div>
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import SubPageNavbar from '../../../components/feature/SubPageNavbar';
import { orderApi, productApi } from '../../../api';
import type { OrderItemVo, OrderVo } from '../../../types/backend';

interface ReviewDraft {
  rating: number;
  content: string;
  submitting: boolean;
}

function toast(message: string) {
  const el = document.createElement('div');
  el.className = 'fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gray-900/90 text-white px-5 py-3 rounded-xl text-sm z-[200]';
  el.textContent = message;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1800);
}

export default function OrderReviewPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<OrderVo | null>(null);
  const [drafts, setDrafts] = useState<Record<string, ReviewDraft>>({});

  const pendingItems = useMemo(
    () => (order?.items || []).filter((item) => item.reviewStatus !== 'Reviewed'),
    [order?.items]
  );

  const loadOrder = () => {
    if (!id) return;
    orderApi.detail(id)
      .then((data) => {
        setOrder(data);
        const nextDrafts: Record<string, ReviewDraft> = {};
        data.items.forEach((item) => {
          if (item.reviewStatus !== 'Reviewed') {
            nextDrafts[String(item.id)] = drafts[String(item.id)] || { rating: 5, content: '', submitting: false };
          }
        });
        setDrafts(nextDrafts);
      })
      .catch(() => setOrder(null));
  };

  useEffect(() => {
    loadOrder();
  }, [id]);

  const updateDraft = (itemId: string, patch: Partial<ReviewDraft>) => {
    setDrafts((current) => ({
      ...current,
      [itemId]: { ...(current[itemId] || { rating: 5, content: '', submitting: false }), ...patch },
    }));
  };

  const submitReview = async (item: OrderItemVo) => {
    if (!order) return;
    const itemId = String(item.id);
    const draft = drafts[itemId] || { rating: 5, content: '', submitting: false };
    if (!draft.content.trim()) {
      toast('请填写评价内容');
      return;
    }
    updateDraft(itemId, { submitting: true });
    try {
      await productApi.addComment({
        productId: item.productId,
        orderId: order.orderId,
        orderItemId: item.id,
        rating: draft.rating,
        content: draft.content.trim(),
      });
      toast('评价已提交');
      await orderApi.detail(order.orderId).then(setOrder);
      setDrafts((current) => {
        const next = { ...current };
        delete next[itemId];
        return next;
      });
    } catch (error) {
      updateDraft(itemId, { submitting: false });
      toast(error instanceof Error ? error.message : '评价提交失败');
    }
  };

  if (!order) {
    return (
      <div className="fixed inset-0 bg-[#F7F8FA] flex flex-col">
        <SubPageNavbar title="评价订单" />
        <div className="flex-1 flex flex-col items-center justify-center px-6">
          <i className="ri-file-unknow-line text-[64px] text-gray-200 mb-4" />
          <p className="text-sm text-gray-400 mb-6">订单不存在或加载失败</p>
          <button onClick={() => navigate('/orders')} className="h-10 px-6 rounded bg-[#FF6B00] text-white text-sm font-medium">返回订单列表</button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-[#F7F8FA] flex flex-col">
      <SubPageNavbar title="评价订单" />
      <div className="flex-1 overflow-y-auto px-4" style={{ paddingTop: '64px', paddingBottom: '20px', WebkitOverflowScrolling: 'touch' }}>
        {pendingItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center pt-24">
            <i className="ri-checkbox-circle-line text-[64px] text-[#00B96B] mb-4" />
            <p className="text-sm text-gray-500 mb-6">该订单商品已全部评价</p>
            <button onClick={() => navigate(`/orders/${order.orderId}`)} className="h-10 px-6 rounded bg-[#FF6B00] text-white text-sm font-medium">返回订单详情</button>
          </div>
        ) : (
          <div className="space-y-3">
            {pendingItems.map((item) => {
              const itemId = String(item.id);
              const draft = drafts[itemId] || { rating: 5, content: '', submitting: false };
              return (
                <div key={itemId} className="bg-white rounded-xl overflow-hidden shadow-sm">
                  <div className="p-4 flex gap-3 border-b border-[#F5F5F5]">
                    <div className="w-[72px] h-[72px] rounded-lg overflow-hidden bg-[#F5F5F5] flex-shrink-0">
                      {item.productImage ? <img src={item.productImage} alt={item.productName} className="w-full h-full object-cover object-top" /> : <div className="w-full h-full flex items-center justify-center text-[#C8C8C8]"><i className="ri-image-line text-xl" /></div>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-medium text-[#1A1A1A] line-clamp-2 leading-[1.4]">{item.productName}</h3>
                      {item.specsText && <p className="mt-1 text-xs text-[#999]">{item.specsText}</p>}
                      <p className="mt-2 text-sm font-semibold text-[#FF4D4F]">¥{Number(item.price || 0).toFixed(2)}</p>
                    </div>
                  </div>

                  <div className="p-4 space-y-4">
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-[#666]">评分</span>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button key={star} onClick={() => updateDraft(itemId, { rating: star })} className="w-8 h-8 flex items-center justify-center">
                            <i className={`${star <= draft.rating ? 'ri-star-fill text-[#FAAD14]' : 'ri-star-line text-[#D9D9D9]'} text-xl`} />
                          </button>
                        ))}
                      </div>
                    </div>

                    <textarea
                      value={draft.content}
                      onChange={(event) => updateDraft(itemId, { content: event.target.value })}
                      placeholder="分享商品质量、物流、服务等体验"
                      maxLength={500}
                      className="w-full h-28 resize-none rounded-xl bg-[#F7F8FA] px-3 py-3 text-sm text-[#1A1A1A] placeholder-[#BFBFBF] outline-none border border-transparent focus:border-[#FF6B00]"
                    />

                    <div className="flex items-center justify-between">
                      <span className="text-xs text-[#999]">{draft.content.length}/500</span>
                      <button
                        disabled={draft.submitting}
                        onClick={() => submitReview(item)}
                        className="h-9 px-5 rounded-full bg-[#FF6B00] text-white text-sm font-medium disabled:opacity-60"
                      >
                        {draft.submitting ? '提交中' : '提交评价'}
                      </button>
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

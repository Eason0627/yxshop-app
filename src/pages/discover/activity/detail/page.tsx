import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { marketingApi, productApi } from '../../../../api';
import type { ActivityVo, AppProductVo } from '../../../../types/backend';
import { productMainImage } from '../../../../utils/backendMappers';

export default function ActivityPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activity, setActivity] = useState<ActivityVo | null>(null);
  const [products, setProducts] = useState<AppProductVo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }
    let mounted = true;
    Promise.all([
      marketingApi.activities({ pageNum: 1, pageSize: 100, status: 1 }),
      productApi.recommendations({ scene: 'activity', activityId: id, pageNum: 1, pageSize: 20 }),
    ]).then(([activities, productPage]) => {
      if (!mounted) return;
      const target = activities.find((item) => String(item.id) === String(id)) || null;
      setActivity(target);
      setProducts(productPage.records || productPage.list || productPage.rows || []);
    }).catch(() => {
      if (!mounted) return;
      setActivity(null);
      setProducts([]);
    }).finally(() => {
      if (mounted) setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] flex items-center justify-center">
        <div className="text-center text-[#999]">
          <i className="ri-loader-4-line text-4xl animate-spin mb-3"></i>
          <p className="text-sm">加载活动中...</p>
        </div>
      </div>
    );
  }

  if (!activity) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] flex items-center justify-center">
        <div className="text-center">
          <i className="ri-error-warning-line text-5xl text-[#999999] mb-3"></i>
          <p className="text-sm text-[#666666]">活动不存在</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-[#F5F5F5] flex flex-col">
      <div className="flex-shrink-0 bg-white border-b border-[#F0F0F0] z-40">
        <div className="h-[56px] flex items-center px-4">
          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 flex items-center justify-center active:bg-[#F5F5F5] rounded-lg transition-colors"
          >
            <i className="ri-arrow-left-line text-xl text-[#333333]"></i>
          </button>
          <h1 className="flex-1 text-center text-base font-semibold text-[#333333] pr-9">
            {activity.title}
          </h1>
        </div>
      </div>

      <div
        className="flex-1 overflow-y-auto"
        style={{
          paddingBottom: 'calc(72px + env(safe-area-inset-bottom, 0px))',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        <div className="relative w-full aspect-[16/9] bg-white">
          {activity.image && <img src={activity.image} alt={activity.title} className="w-full h-full object-cover" />}
          <div className="absolute top-4 left-4 bg-[#FF4D4F] text-white text-xs px-3 py-1 rounded-full font-medium">
            {activity.tag || activity.type || '活动'}
          </div>
          <div className="absolute bottom-3 right-3 bg-black/50 backdrop-blur-sm text-white text-[10px] px-2.5 py-1 rounded-full flex items-center gap-1">
            <i className="ri-user-line text-xs"></i>
            <span>{activity.participants || 0}人已参与</span>
          </div>
        </div>

        <div className="bg-white px-4 py-4 mb-2">
          <h2 className="text-xl font-semibold text-[#333333] mb-1.5">{activity.title}</h2>
          <p className="text-sm text-[#666666] mb-3">{activity.subtitle || activity.discountText}</p>
          <div className="bg-[#FFF1F0] rounded-xl px-4 py-3">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5">
                <i className="ri-fire-fill text-[#FF4D4F] text-sm"></i>
                <span className="text-xs font-medium text-[#FF4D4F]">热度{activity.hotPercent || 0}%</span>
              </div>
              <span className="text-[10px] text-[#999]">{activity.discountText || '限时优惠'}</span>
            </div>
            <div className="relative w-full h-2 bg-[#FFD6D6] rounded-full overflow-hidden">
              <div
                className="absolute left-0 top-0 h-full rounded-full"
                style={{
                  width: `${activity.hotPercent || 0}%`,
                  background: 'linear-gradient(90deg, #FF4D4F 0%, #FF7A45 100%)',
                }}
              />
            </div>
          </div>
        </div>

        <div className="bg-white px-4 py-4 mb-2">
          <h3 className="text-base font-semibold text-[#333333] mb-3">活动规则</h3>
          <div className="space-y-2.5 text-sm text-[#666666]">
            {['活动期间下方商品参与优惠', '优惠以订单结算页展示为准', '部分商品库存有限，先到先得'].map((rule, idx) => (
              <p key={idx} className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#165DFF]/10 text-[#165DFF] text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span>{rule}</span>
              </p>
            ))}
          </div>
        </div>

        <div className="bg-white px-4 py-4">
          <div className="flex items-center gap-2 mb-3">
            <h3 className="text-base font-semibold text-[#333333]">活动商品</h3>
            <span className="text-[10px] text-[#999] bg-[#F5F5F5] px-2 py-0.5 rounded-full">共{products.length}件</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {products.map((product) => (
              <button
                key={String(product.id)}
                className="bg-[#F8F9FF] rounded-xl overflow-hidden active:scale-[0.97] transition-transform cursor-pointer text-left"
                onClick={() => navigate(`/detail/${product.id}`)}
              >
                <div className="w-full aspect-square overflow-hidden">
                  <img src={productMainImage(product)} alt={product.name} className="w-full h-full object-cover object-top" />
                </div>
                <div className="p-2.5">
                  <p className="text-xs text-[#333333] line-clamp-2 mb-1.5 leading-relaxed min-h-[32px]">{product.name}</p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-[10px] text-[#FF4D4F]">¥</span>
                    <span className="text-base font-semibold text-[#FF4D4F]">{Number(product.price || 0).toFixed(2)}</span>
                  </div>
                  <div className="mt-1.5 bg-[#FF4D4F]/10 text-[#FF4D4F] text-[10px] px-1.5 py-0.5 rounded inline-block">
                    {activity.tag || '活动'}价
                  </div>
                </div>
              </button>
            ))}
          </div>

          {products.length === 0 && (
            <div className="py-12 text-center">
              <i className="ri-inbox-line text-4xl text-[#D9D9D9] mb-2"></i>
              <p className="text-xs text-[#999]">暂无活动商品</p>
            </div>
          )}
        </div>
      </div>

      <div
        className="flex-shrink-0 bg-white border-t border-[#F0F0F0] px-4 py-3"
        style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom, 0px))' }}
      >
        <button onClick={() => navigate('/')} className="w-full bg-[#165DFF] text-white text-base font-medium py-3 rounded-full active:bg-[#0040C0] transition-colors">
          去选购活动商品
        </button>
      </div>
    </div>
  );
}

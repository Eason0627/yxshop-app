import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { marketingApi } from '../../../api';
import type { ActivityVo } from '../../../types/backend';

export default function ActivityListPage() {
  const navigate = useNavigate();
  const [activities, setActivities] = useState<ActivityVo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    marketingApi.activities({ status: 1, pageNum: 1, pageSize: 50 })
      .then((data) => {
        if (mounted) setActivities(data);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const formatParticipants = (num?: number) => {
    const value = num || 0;
    if (value >= 10000) return `${(value / 10000).toFixed(1)}万`;
    return value.toString();
  };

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
          <h1 className="flex-1 text-center text-base font-semibold text-[#333333] pr-9">活动专区</h1>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4" style={{ WebkitOverflowScrolling: 'touch' }}>
        <div className="flex items-center gap-2 mb-4">
          <i className="ri-fire-fill text-[#FF4D4F] text-sm"></i>
          <span className="text-xs text-[#666]">
            共 <span className="text-[#FF4D4F] font-semibold">{activities.length}</span> 个活动正在进行
          </span>
        </div>

        {loading ? (
          <div className="flex justify-center py-20 text-sm text-[#999]">
            <i className="ri-loader-4-line animate-spin mr-2 text-[#FF4D4F]" />
            加载活动中...
          </div>
        ) : activities.length === 0 ? (
          <div className="py-20 text-center text-sm text-[#999]">暂无活动</div>
        ) : (
          <div className="space-y-3">
            {activities.map((activity) => (
              <button
                key={String(activity.id)}
                onClick={() => navigate(`/activity/${activity.id}`)}
                className="w-full bg-white rounded-2xl overflow-hidden active:scale-[0.98] transition-transform cursor-pointer text-left"
              >
                <div className="relative w-full aspect-[2/1] overflow-hidden bg-[#F0F0F0]">
                  {activity.image && (
                    <img src={activity.image} alt={activity.title} className="w-full h-full object-cover" />
                  )}
                  <div className="absolute top-3 left-3 text-white text-[10px] px-2 py-0.5 rounded-full font-medium"
                    style={{ backgroundColor: activity.tagBg || '#FF4D4F', color: activity.tagColor || '#fff' }}>
                    {activity.tag || activity.type || '活动'}
                  </div>
                </div>

                <div className="px-4 py-3">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1 min-w-0 mr-3">
                      <h3 className="text-sm font-semibold text-[#333] mb-0.5">{activity.title}</h3>
                      <p className="text-xs text-[#999]">{activity.subtitle || activity.discountText}</p>
                    </div>
                    <div className="flex-shrink-0 bg-[#165DFF] text-white text-[10px] px-3 py-1.5 rounded-full font-medium">
                      去参与
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1">
                        <div className="w-16 h-1.5 bg-[#F5F5F5] rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${activity.hotPercent || 0}%`,
                              background: 'linear-gradient(90deg, #FF4D4F 0%, #FF7A45 100%)',
                            }}
                          />
                        </div>
                        <span className="text-[10px] text-[#FF4D4F] font-medium">{activity.hotPercent || 0}%</span>
                      </div>
                      <span className="text-[10px] text-[#999]">{formatParticipants(activity.participants)}人参与</span>
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}

        <div className="py-6 text-center">
          <p className="text-xs text-[#BBBBBB]">— 已加载全部活动 —</p>
        </div>
      </div>
    </div>
  );
}

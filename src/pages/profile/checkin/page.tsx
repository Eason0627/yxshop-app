import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { pointsApi } from '../../../api';
import type { PointsAccountVo } from '../../../types/backend';
import type { CheckinConfigVo, CheckinMilestoneVo, CheckinRuleVo } from '../../../types/points';

interface CheckinDay {
  day: string;
  date: string;
  points: number;
  signed: boolean;
  isToday: boolean;
}

interface CheckinWeekRecord {
  checkinDate?: string;
  points?: number;
  continuousDays?: number;
}

interface TodayCheckinVo {
  checked: boolean;
  points?: number;
  continuousDays?: number;
  milestoneRewardPoints?: number;
  weeklyRecords?: CheckinWeekRecord[];
  record?: CheckinWeekRecord;
}

const MORE_WAYS = [
  {
    icon: 'ri-shopping-bag-3-line',
    title: '购物得积分',
    desc: '每消费 ¥1 得 1 积分，无上限',
    action: '去购物',
    path: '/',
  },
  {
    icon: 'ri-share-forward-line',
    title: '分享得积分',
    desc: '每次分享商品 +10 积分',
    action: '去分享',
    path: '/',
  },
  {
    icon: 'ri-star-line',
    title: '评价得积分',
    desc: '完成评价 +20 积分',
    action: '去评价',
    path: '/orders',
  },
];

export default function CheckinPage() {
  const navigate = useNavigate();
  const [weekData, setWeekData] = useState<CheckinDay[]>([]);
  const [hasSigned, setHasSigned] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastPoints, setToastPoints] = useState(0);
  const [consecutiveDays, setConsecutiveDays] = useState(0);
  const [account, setAccount] = useState<PointsAccountVo | null>(null);
  const [config, setConfig] = useState<CheckinConfigVo>({ weeklyRules: [], milestones: [] });
  const userPoints = account?.currentPoints ?? 0;

  useEffect(() => {
    let mounted = true;
    Promise.all([pointsApi.account(), pointsApi.todayCheckin(), pointsApi.checkinConfig()])
      .then(([accountData, todayData, configData]) => {
        if (!mounted) return;
        const today = todayData as TodayCheckinVo;
        setAccount(accountData);
        setConfig(configData);
        setHasSigned(Boolean(today.checked));
        setConsecutiveDays(today.continuousDays || 0);
        setWeekData(buildWeekData(configData.weeklyRules, today.weeklyRecords || []));
      })
      .catch(() => {
        if (!mounted) return;
        const fallbackConfig: CheckinConfigVo = {
          weeklyRules: defaultWeeklyRules(),
          milestones: defaultMilestones(),
        };
        setAccount(null);
        setConfig(fallbackConfig);
        setHasSigned(false);
        setConsecutiveDays(0);
        setWeekData(buildWeekData(fallbackConfig.weeklyRules, []));
      });
    return () => {
      mounted = false;
    };
  }, []);

  const todayIndex = weekData.findIndex((item) => item.isToday);
  const todayPoints = todayIndex >= 0 ? weekData[todayIndex].points : resolveTodayPoints(config.weeklyRules);
  const signedCount = weekData.filter((item) => item.signed).length;
  const milestones = config.milestones.length > 0 ? config.milestones : defaultMilestones();

  const currentPointsDisplay = useMemo(() => userPoints.toLocaleString(), [userPoints]);

  const handleCheckin = async () => {
    if (hasSigned) return;
    const result = (await pointsApi.checkin()) as TodayCheckinVo;
    const points = result.points || result.record?.points || todayPoints;
    setHasSigned(true);
    setConsecutiveDays(result.continuousDays || consecutiveDays + 1);
    setWeekData(buildWeekData(config.weeklyRules, result.weeklyRecords || []));
    setToastPoints(points);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2500);
    const nextAccount = await pointsApi.account();
    setAccount(nextAccount);
  };

  return (
    <div className="fixed inset-0 bg-[#F7F8FA] flex flex-col">
      <div className="flex-shrink-0 bg-white border-b border-[#F0F0F0] z-40">
        <div className="flex items-center h-[44px] px-4">
          <button onClick={() => navigate(-1)} className="w-8 h-8 flex items-center justify-center active:opacity-60 mr-2">
            <i className="ri-arrow-left-line text-xl text-[#1A1A1A]"></i>
          </button>
          <div className="flex-1 flex items-center justify-center">
            <h2 className="text-[16px] font-semibold text-[#1A1A1A]">每日签到</h2>
          </div>
          <button onClick={() => navigate('/points-mall/detail')} className="w-8 h-8 flex items-center justify-center active:opacity-60">
            <i className="ri-history-line text-xl text-[#1A1A1A]"></i>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide pb-6">
        <div className="mx-4 mt-4 rounded-lg overflow-hidden relative h-[140px]">
          <div className="absolute inset-0 bg-gradient-to-br from-[#FFAA5A] via-[#FF8A3D] to-[#FF6B00]" />
          <div className="relative z-10 px-5 py-4 h-full flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div className="w-5 h-5 flex items-center justify-center">
                  <i className="ri-copper-coin-line text-[#FFD666] text-base"></i>
                </div>
                <span className="text-white/80 text-xs font-medium">我的积分</span>
              </div>
              <div className="flex items-center gap-1 bg-white/15 px-2.5 py-0.5 rounded-full">
                <div className="w-3.5 h-3.5 flex items-center justify-center">
                  <i className="ri-fire-line text-[#FFD666] text-xs"></i>
                </div>
                <span className="text-white text-[11px]">
                  连续签到 <span className="text-[#FFD666] font-bold">{consecutiveDays}</span> 天
                </span>
              </div>
            </div>
            <div className="flex items-end justify-between">
              <div className="flex items-end gap-1.5">
                <span className="text-white text-[36px] font-bold leading-none">{currentPointsDisplay}</span>
                <span className="text-white/60 text-sm mb-0.5">分</span>
              </div>
              <div className="flex items-center gap-1 text-white/70 text-[11px]">
                <div className="w-3.5 h-3.5 flex items-center justify-center">
                  <i className="ri-calendar-check-line text-xs"></i>
                </div>
                <span>本周已签 <span className="text-white font-semibold">{signedCount}</span> 天</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-4 mt-3 bg-white rounded-lg px-4 pt-4 pb-5">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[14px] font-semibold text-[#1A1A1A]">本周签到</span>
            <span className="text-[11px] text-[#999]">基础积分按活动规则实时计算</span>
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {weekData.map((item, index) => (
              <div key={index} className="flex flex-col items-center gap-1">
                <span className="text-[10px] text-[#999]">{item.day}</span>
                <div
                  className={`w-full aspect-square rounded-md flex flex-col items-center justify-center gap-0.5 transition-all ${
                    item.signed
                      ? 'bg-[#FF6B00]'
                      : item.isToday
                      ? 'bg-[#FFF3E8] border-2 border-[#FF6B00]'
                      : 'bg-[#F5F5F5]'
                  }`}
                >
                  {item.signed ? (
                    <>
                      <div className="w-4 h-4 flex items-center justify-center">
                        <i className="ri-check-line text-white text-sm font-bold"></i>
                      </div>
                      <span className="text-white text-[9px] font-medium">+{item.points}</span>
                    </>
                  ) : item.isToday ? (
                    <>
                      <div className="w-4 h-4 flex items-center justify-center">
                        <i className="ri-copper-coin-line text-[#FF6B00] text-sm"></i>
                      </div>
                      <span className="text-[#FF6B00] text-[9px] font-semibold">+{item.points}</span>
                    </>
                  ) : (
                    <>
                      <div className="w-4 h-4 flex items-center justify-center">
                        <i className="ri-copper-coin-line text-[#BFBFBF] text-sm"></i>
                      </div>
                      <span className="text-[#BFBFBF] text-[9px]">+{item.points}</span>
                    </>
                  )}
                </div>
                <span className={`text-[9px] ${item.isToday ? 'text-[#FF6B00] font-semibold' : 'text-[#BFBFBF]'}`}>
                  {item.isToday ? '今天' : item.date.slice(3)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mx-4 mt-3 bg-white rounded-lg px-4 pt-4 pb-5">
          <div className="flex items-center gap-1.5 mb-4">
            <div className="w-4 h-4 flex items-center justify-center">
              <i className="ri-trophy-line text-[#8C8C8C] text-sm"></i>
            </div>
            <span className="text-[14px] font-semibold text-[#1A1A1A]">连续签到奖励</span>
          </div>

          <div className="relative mb-5">
            <div className="h-1 bg-[#F0F0F0] rounded-full overflow-hidden">
              <div className="h-full bg-[#FF6B00] rounded-full transition-all duration-500" style={{ width: `${Math.min((consecutiveDays / 30) * 100, 100)}%` }} />
            </div>
            {milestones.map((milestone) => (
              <div
                key={milestone.days}
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2"
                style={{ left: `${(milestone.days / 30) * 100}%` }}
              >
                <div className={`w-2.5 h-2.5 rounded-full border-2 ${consecutiveDays >= milestone.days ? 'bg-[#FF6B00] border-[#FF6B00]' : 'bg-white border-[#D9D9D9]'}`} />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-4 gap-2">
            {milestones.map((milestone) => {
              const reached = consecutiveDays >= milestone.days;
              return (
                <div
                  key={milestone.days}
                  className={`flex flex-col items-center gap-1.5 py-3 rounded-md border transition-all ${
                    reached ? 'border-[#FF6B00]/30 bg-[#FFF3E8]' : 'border-[#F0F0F0] bg-[#FAFAFA]'
                  }`}
                >
                  <div className="w-7 h-7 flex items-center justify-center">
                    <i className={`${milestone.icon || 'ri-gift-line'} text-lg ${reached ? 'text-[#FF6B00]' : 'text-[#BFBFBF]'}`}></i>
                  </div>
                  <span className={`text-[11px] font-bold ${reached ? 'text-[#FF6B00]' : 'text-[#8C8C8C]'}`}>{milestone.days}天</span>
                  <span className="text-[9px] text-[#999] text-center leading-tight px-1">{milestone.label}</span>
                  {reached && (
                    <div className="flex items-center gap-0.5">
                      <div className="w-3 h-3 flex items-center justify-center">
                        <i className="ri-check-line text-[9px] text-[#FF6B00]"></i>
                      </div>
                      <span className="text-[9px] font-medium text-[#FF6B00]">已达成</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="mx-4 mt-4">
          <button
            onClick={handleCheckin}
            disabled={hasSigned}
            className={`w-full h-[52px] rounded-lg text-[16px] font-bold transition-all active:scale-[0.98] flex items-center justify-center gap-2 ${
              hasSigned ? 'bg-[#F0F0F0] text-[#BFBFBF]' : 'bg-[#FF6B00] text-white'
            }`}
          >
            {hasSigned ? (
              <>
                <div className="w-5 h-5 flex items-center justify-center">
                  <i className="ri-check-double-line text-lg"></i>
                </div>
                今日已签到
              </>
            ) : (
              <>
                <div className="w-5 h-5 flex items-center justify-center">
                  <i className="ri-calendar-check-line text-lg"></i>
                </div>
                立即签到 · 今日 +{todayPoints} 积分
              </>
            )}
          </button>
        </div>

        <div className="mx-4 mt-3 bg-white rounded-lg overflow-hidden">
          <div className="px-4 pt-3 pb-2 flex items-center gap-1.5">
            <span className="text-[14px] font-semibold text-[#1A1A1A]">更多获取积分方式</span>
          </div>
          {MORE_WAYS.map((item, index) => (
            <button
              key={item.title}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-4 py-3 active:bg-[#F7F8FA] transition-colors ${index < MORE_WAYS.length - 1 ? 'border-b border-[#F5F5F5]' : ''}`}
            >
              <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#F5F5F5]">
                <i className={`${item.icon} text-base text-[#595959]`}></i>
              </div>
              <div className="flex-1 text-left">
                <div className="text-[13px] font-medium text-[#1A1A1A]">{item.title}</div>
                <div className="text-[11px] text-[#999] mt-0.5">{item.desc}</div>
              </div>
              <span className="text-[12px] text-[#FF6B00] font-medium">{item.action}</span>
              <i className="ri-arrow-right-s-line text-base text-[#BFBFBF]"></i>
            </button>
          ))}
        </div>
      </div>

      {showToast && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none">
          <div className="bg-white rounded-lg shadow-xl px-8 py-6 flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-full bg-[#FFF3E8] flex items-center justify-center">
              <div className="w-8 h-8 flex items-center justify-center">
                <i className="ri-checkbox-circle-fill text-3xl text-[#FF6B00]"></i>
              </div>
            </div>
            <div className="text-[16px] font-bold text-[#1A1A1A]">签到成功！</div>
            <div className="flex items-center gap-1">
              <div className="w-4 h-4 flex items-center justify-center">
                <i className="ri-copper-coin-line text-[#FAAD14] text-sm"></i>
              </div>
              <span className="text-[#FAAD14] font-bold text-[18px]">+{toastPoints}</span>
              <span className="text-[#999] text-[13px]">积分已到账</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function buildWeekData(rules: CheckinRuleVo[], records: CheckinWeekRecord[]) {
  const weekNames = ['日', '一', '二', '三', '四', '五', '六'];
  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() - today.getDay());
  const recordMap = new Map(records.map((item) => [item.checkinDate, item]));
  const normalizedRules = rules.length > 0 ? rules : defaultWeeklyRules();

  return Array.from({ length: 7 }).map((_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    const isoDate = toIsoDate(date);
    const isToday = isoDate === toIsoDate(today);
    const dayOfWeek = date.getDay() === 0 ? 7 : date.getDay();
    const rule = normalizedRules.find((item) => item.dayOfWeek === dayOfWeek);
    const record = recordMap.get(isoDate);
    return {
      day: weekNames[date.getDay()],
      date: `${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`,
      points: record?.points || rule?.points || 5,
      signed: Boolean(record),
      isToday,
    };
  });
}

function resolveTodayPoints(rules: CheckinRuleVo[]) {
  const normalizedRules = rules.length > 0 ? rules : defaultWeeklyRules();
  const jsDay = new Date().getDay();
  const dayOfWeek = jsDay === 0 ? 7 : jsDay;
  return normalizedRules.find((item) => item.dayOfWeek === dayOfWeek)?.points || 5;
}

function toIsoDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function defaultWeeklyRules(): CheckinRuleVo[] {
  return [
    { dayOfWeek: 1, label: '周一', points: 5 },
    { dayOfWeek: 2, label: '周二', points: 5 },
    { dayOfWeek: 3, label: '周三', points: 6 },
    { dayOfWeek: 4, label: '周四', points: 6 },
    { dayOfWeek: 5, label: '周五', points: 7 },
    { dayOfWeek: 6, label: '周六', points: 8 },
    { dayOfWeek: 7, label: '周日', points: 8 },
  ];
}

function defaultMilestones(): CheckinMilestoneVo[] {
  return [
    { days: 3, rewardPoints: 10, label: '+10积分', icon: 'ri-gift-line' },
    { days: 7, rewardPoints: 30, label: '+30积分', icon: 'ri-medal-line' },
    { days: 15, rewardPoints: 80, label: '+80积分', icon: 'ri-vip-crown-line' },
    { days: 30, rewardPoints: 200, label: '+200积分', icon: 'ri-trophy-line' },
  ];
}


export const checkinWeekData = [
  { day: '一', date: '01/09', signed: true, points: 5 },
  { day: '二', date: '01/10', signed: true, points: 5 },
  { day: '三', date: '01/11', signed: true, points: 5 },
  { day: '四', date: '01/12', signed: true, points: 5 },
  { day: '五', date: '01/13', signed: true, points: 5 },
  { day: '六', date: '01/14', signed: true, points: 10 },
  { day: '日', date: '01/15', signed: false, points: 10, isToday: true },
];

export const checkinMilestones = [
  {
    days: 3,
    reward: '额外 +15 积分',
    icon: 'ri-copper-coin-line',
    color: '#00B96B',
    bg: '#E8FAF2',
    reached: true,
  },
  {
    days: 7,
    reward: '额外 +50 积分',
    icon: 'ri-gift-line',
    color: '#165DFF',
    bg: '#EEF3FF',
    reached: false,
  },
  {
    days: 14,
    reward: '专属优惠券 ×1',
    icon: 'ri-coupon-3-line',
    color: '#FF7A45',
    bg: '#FFF3EE',
    reached: false,
  },
  {
    days: 30,
    reward: '神秘大礼包',
    icon: 'ri-vip-crown-line',
    color: '#FAAD14',
    bg: '#FFFBE6',
    reached: false,
  },
];

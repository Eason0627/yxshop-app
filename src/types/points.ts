export interface PointsMallCategoryVo {
  name: string;
  count: number;
}

export interface PointsMallMetaVo {
  categories: PointsMallCategoryVo[];
  totalGoods?: number;
}

export interface CheckinRuleVo {
  dayOfWeek: number;
  label: string;
  points: number;
}

export interface CheckinMilestoneVo {
  days: number;
  rewardPoints: number;
  label: string;
  icon?: string;
}

export interface CheckinConfigVo {
  campaignId?: string | number;
  name?: string;
  status?: number | string;
  startAt?: string;
  endAt?: string;
  weeklyRules: CheckinRuleVo[];
  milestones: CheckinMilestoneVo[];
}

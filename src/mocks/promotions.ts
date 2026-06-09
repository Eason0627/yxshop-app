export interface Promotion {
  id: string;
  name: string;
  type: 'discount' | 'threshold' | 'gift' | 'shipping';
  discount: number; // 折扣金额或百分比
  threshold?: number; // 门槛金额
  description: string;
  startDate: string;
  endDate: string;
  isPlatform: boolean; // 是否为平台活动
}

export const promotions: Promotion[] = [
  {
    id: 'promo_double11',
    name: '双11全场狂欢',
    type: 'threshold',
    discount: 50,
    threshold: 299,
    description: '全场满299减50',
    startDate: '2024-11-01',
    endDate: '2024-11-11',
    isPlatform: true
  },
  {
    id: 'promo_new_product',
    name: '新品首发特惠',
    type: 'discount',
    discount: 100,
    description: '新品直降100元',
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    isPlatform: true
  },
  {
    id: 'promo_vip_exclusive',
    name: '会员专享折扣',
    type: 'threshold',
    discount: 30,
    threshold: 199,
    description: '会员满199减30',
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    isPlatform: true
  },
  {
    id: 'promo_free_shipping',
    name: '全场包邮',
    type: 'shipping',
    discount: 15,
    threshold: 99,
    description: '满99免运费',
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    isPlatform: true
  },
  {
    id: 'promo_flash_sale',
    name: '限时秒杀',
    type: 'discount',
    discount: 200,
    description: '限时直降200元',
    startDate: '2024-01-15',
    endDate: '2024-01-31',
    isPlatform: true
  },
  {
    id: 'promo_brand_day',
    name: '品牌日特惠',
    type: 'threshold',
    discount: 80,
    threshold: 499,
    description: '品牌日满499减80',
    startDate: '2024-02-01',
    endDate: '2024-02-29',
    isPlatform: true
  },
  {
    id: 'promo_spring_festival',
    name: '春节大促',
    type: 'threshold',
    discount: 100,
    threshold: 599,
    description: '春节满599减100',
    startDate: '2024-02-01',
    endDate: '2024-02-18',
    isPlatform: true
  },
  {
    id: 'promo_student',
    name: '学生专享',
    type: 'discount',
    discount: 50,
    description: '学生认证立减50',
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    isPlatform: true
  }
];

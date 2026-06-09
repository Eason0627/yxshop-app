
export type WaterfallItemType = 'product' | 'hotSale' | 'brandPick' | 'ad' | 'guessLike' | 'editorPick' | 'podium' | 'activityCard';

export interface PodiumProduct {
  rank: 1 | 2 | 3;
  id: string;
  name: string;
  price: number;
  image: string;
  sales: number;
}

export interface WaterfallItem {
  id: string;
  type: WaterfallItemType;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  imageRatio: number;
  tag?: string;
  tagColor?: string;
  tagBg?: string;
  rank?: number;
  sales?: number;
  rating?: number;
  shopId?: string;
  shopName?: string;
  shopAvatar?: string;
  subtitle?: string;
  likes?: number;
  // podium 类型专用
  podiumItems?: PodiumProduct[];
  // activityCard 类型专用
  activityId?: string;
  activityTag?: string;
  activityTitle?: string;
  activitySubtitle?: string;
  activityEndTime?: number;
  activityDiscount?: string;
}

export const waterfallItems: WaterfallItem[] = [
  // ── 颁奖台卡片（跨双列，占满宽度，放在最前面）──
  {
    id: 'podium_card',
    type: 'podium',
    name: '热销TOP3颁奖台',
    price: 0,
    image: '',
    imageRatio: 1,
    podiumItems: [
      {
        rank: 2,
        id: 'apple_01',
        name: 'iPhone 15 Pro Max 256GB',
        price: 9999,
        image: '/api/static/images/wf1.jpg',
        sales: 15678,
      },
      {
        rank: 1,
        id: 'xiaomi_01',
        name: '小米14 Pro 徕卡光学',
        price: 4999,
        image: '/api/static/images/xiaomi01.jpg',
        sales: 18765,
      },
      {
        rank: 3,
        id: 'apple_03',
        name: 'AirPods Pro 2代 USB-C',
        price: 1899,
        image: '/api/static/images/wf6.jpg',
        sales: 12456,
      },
    ],
  },

  // ── 活动卡片 1 ──
  {
    id: 'act_card_1',
    type: 'activityCard',
    name: '双11狂欢预售',
    price: 0,
    image: '/api/static/images/discover-act1.jpg',
    imageRatio: 1.1,
    activityId: 'act1',
    activityTag: '限时抢购',
    activityTitle: '双11狂欢预售',
    activitySubtitle: '预付定金立减50元',
    activityEndTime: Date.now() + 2 * 24 * 60 * 60 * 1000,
    activityDiscount: '立减50',
  },

  // ── 普通商品 ──
  {
    id: 'w2',
    type: 'product',
    name: '无线蓝牙耳机 主动降噪 长续航40h',
    price: 399,
    originalPrice: 599,
    image: '/api/static/images/wf2.jpg',
    imageRatio: 1.0,
    tag: '热门推荐',
    tagColor: '#165DFF',
    tagBg: '#E8F0FF',
    shopId: 'shop_default',
    shopName: '数码精品店',
    shopAvatar: '/api/static/images/shopdefault.jpg',
    sales: 5678,
    likes: 892
  },
  {
    id: 'w3',
    type: 'brandPick',
    name: 'Nike Air Max 270 气垫跑步鞋',
    price: 1299,
    originalPrice: 1599,
    image: '/api/static/images/wf3.jpg',
    imageRatio: 1.3,
    tag: 'Nike官方',
    tagColor: '#FFFFFF',
    tagBg: '#165DFF',
    shopId: 'shop_nike',
    shopName: 'Nike官方旗舰店',
    shopAvatar: '/api/static/images/nikeavatar.jpg',
    sales: 8934,
    likes: 2156
  },
  {
    id: 'w4',
    type: 'guessLike',
    name: '索尼WH-1000XM5 头戴式降噪耳机',
    price: 2499,
    originalPrice: 2999,
    image: '/api/static/images/wf4.jpg',
    imageRatio: 0.9,
    tag: '猜你喜欢',
    tagColor: '#FA8C16',
    tagBg: '#FFF7E6',
    shopId: 'shop_default',
    shopName: '数码精品店',
    shopAvatar: '/api/static/images/shopdefault.jpg',
    sales: 4521,
    likes: 1678
  },

  // ── 活动卡片 2 ──
  {
    id: 'act_card_2',
    type: 'activityCard',
    name: '品牌日特惠',
    price: 0,
    image: '/api/static/images/discover-act3.jpg',
    imageRatio: 1.0,
    activityId: 'act3',
    activityTag: '品牌日',
    activityTitle: '品牌日特惠',
    activitySubtitle: '全场5折起，限时限量',
    activityEndTime: Date.now() + 7 * 24 * 60 * 60 * 1000,
    activityDiscount: '全场5折',
  },

  {
    id: 'w7',
    type: 'editorPick',
    name: '戴森HD15 吹风机 智能温控',
    price: 2990,
    originalPrice: 3490,
    image: '/api/static/images/wf7.jpg',
    imageRatio: 1.375,
    tag: '编辑精选',
    tagColor: '#722ED1',
    tagBg: '#F9F0FF',
    shopId: 'shop_default',
    shopName: '数码精品店',
    shopAvatar: '/api/static/images/shopdefault.jpg',
    sales: 5234,
    likes: 3890
  },
  {
    id: 'w8',
    type: 'product',
    name: '运动跑鞋 透气飞织 减震回弹',
    price: 599,
    originalPrice: 899,
    image: '/api/static/images/wf8.jpg',
    imageRatio: 0.95,
    tag: '热门推荐',
    tagColor: '#165DFF',
    tagBg: '#E8F0FF',
    shopId: 'shop_default',
    shopName: '数码精品店',
    shopAvatar: '/api/static/images/shopdefault.jpg',
    sales: 3456,
    likes: 756
  },
  {
    id: 'w9',
    type: 'brandPick',
    name: 'Adidas Ultraboost 22 缓震跑鞋',
    price: 1099,
    originalPrice: 1499,
    image: '/api/static/images/wf9.jpg',
    imageRatio: 1.1,
    tag: 'Adidas官方',
    tagColor: '#FFFFFF',
    tagBg: '#333333',
    shopId: 'shop_adidas',
    shopName: 'Adidas官方旗舰店',
    shopAvatar: '/api/static/images/adidasavatar.jpg',
    sales: 6234,
    likes: 1890
  },
  {
    id: 'w10',
    type: 'guessLike',
    name: '小米空气净化器 Pro H 除甲醛',
    price: 1499,
    originalPrice: 1799,
    image: '/api/static/images/wf10.jpg',
    imageRatio: 1.4,
    tag: '猜你喜欢',
    tagColor: '#FA8C16',
    tagBg: '#FFF7E6',
    shopId: 'shop_xiaomi',
    shopName: '小米官方旗舰店',
    shopAvatar: '/api/static/images/xiaomiavatar.jpg',
    sales: 3678,
    likes: 1234
  },

  // ── 活动卡片 3 ──
  {
    id: 'act_card_3',
    type: 'activityCard',
    name: '新品首发',
    price: 0,
    image: '/api/static/images/discover-act2.jpg',
    imageRatio: 1.0,
    activityId: 'act2',
    activityTag: '新品首发',
    activityTitle: '科技新品抢先体验',
    activitySubtitle: '前100名下单享8折优惠',
    activityEndTime: Date.now() + 5 * 24 * 60 * 60 * 1000,
    activityDiscount: '限时8折',
  },

  {
    id: 'w11',
    type: 'hotSale',
    name: 'iPad Air M2 11英寸 星光色',
    price: 4799,
    originalPrice: 4999,
    image: '/api/static/images/wf11.jpg',
    imageRatio: 1.05,
    tag: '热销TOP4',
    tagColor: '#FFFFFF',
    tagBg: '#FFA940',
    rank: 4,
    shopId: 'shop_apple',
    shopName: 'Apple官方旗舰店',
    shopAvatar: '/api/static/images/appleavatar.jpg',
    sales: 8934,
    likes: 5678
  },
  {
    id: 'w12',
    type: 'product',
    name: '时尚双肩包 大容量 防泼水面料',
    price: 299,
    originalPrice: 499,
    image: '/api/static/images/wf12.jpg',
    imageRatio: 1.25,
    tag: '热门推荐',
    tagColor: '#165DFF',
    tagBg: '#E8F0FF',
    shopId: 'shop_default',
    shopName: '数码精品店',
    shopAvatar: '/api/static/images/shopdefault.jpg',
    sales: 1890,
    likes: 567
  },
  {
    id: 'w13',
    type: 'editorPick',
    name: '机械键盘 Gasket结构 PBT键帽',
    price: 499,
    originalPrice: 699,
    image: '/api/static/images/wf13.jpg',
    imageRatio: 0.8,
    tag: '编辑精选',
    tagColor: '#722ED1',
    tagBg: '#F9F0FF',
    shopId: 'shop_xiaomi',
    shopName: '小米官方旗舰店',
    shopAvatar: '/api/static/images/xiaomiavatar.jpg',
    sales: 1567,
    likes: 2345
  },
  {
    id: 'w14',
    type: 'guessLike',
    name: '罗技MX Master 3S 无线办公鼠标',
    price: 699,
    originalPrice: 899,
    image: '/api/static/images/wf14.jpg',
    imageRatio: 0.95,
    tag: '猜你喜欢',
    tagColor: '#FA8C16',
    tagBg: '#FFF7E6',
    shopId: 'shop_default',
    shopName: '数码精品店',
    shopAvatar: '/api/static/images/shopdefault.jpg',
    sales: 2890,
    likes: 987
  },
  {
    id: 'w16',
    type: 'brandPick',
    name: 'Dri-FIT 速干运动T恤 透气排汗',
    price: 299,
    originalPrice: 399,
    image: '/api/static/images/wf16.jpg',
    imageRatio: 1.15,
    tag: 'Nike官方',
    tagColor: '#FFFFFF',
    tagBg: '#165DFF',
    shopId: 'shop_nike',
    shopName: 'Nike官方旗舰店',
    shopAvatar: '/api/static/images/nikeavatar.jpg',
    sales: 4567,
    likes: 1345
  },
  {
    id: 'w17',
    type: 'product',
    name: '保温杯 316不锈钢 24h长效保温',
    price: 159,
    originalPrice: 259,
    image: '/api/static/images/wf17.jpg',
    imageRatio: 1.35,
    tag: '热门推荐',
    tagColor: '#165DFF',
    tagBg: '#E8F0FF',
    shopId: 'shop_default',
    shopName: '数码精品店',
    shopAvatar: '/api/static/images/shopdefault.jpg',
    sales: 4567,
    likes: 678
  },
  {
    id: 'w18',
    type: 'hotSale',
    name: 'MacBook Pro 14 M3 Pro 深空黑',
    price: 15999,
    originalPrice: 16999,
    image: '/api/static/images/wf18.jpg',
    imageRatio: 0.85,
    tag: '热销TOP5',
    tagColor: '#FFFFFF',
    tagBg: '#999999',
    rank: 5,
    shopId: 'shop_apple',
    shopName: 'Apple官方旗舰店',
    shopAvatar: '/api/static/images/appleavatar.jpg',
    sales: 6789,
    likes: 8901
  },
  {
    id: 'w19',
    type: 'guessLike',
    name: 'Kindle Paperwhite 5 电子书阅读器',
    price: 998,
    originalPrice: 1298,
    image: '/api/static/images/wf19.jpg',
    imageRatio: 1.2,
    tag: '猜你喜欢',
    tagColor: '#FA8C16',
    tagBg: '#FFF7E6',
    shopId: 'shop_default',
    shopName: '数码精品店',
    shopAvatar: '/api/static/images/shopdefault.jpg',
    sales: 4123,
    likes: 2567
  },
  {
    id: 'w20',
    type: 'editorPick',
    name: 'Bose SoundLink Flex 便携蓝牙音箱',
    price: 1199,
    originalPrice: 1399,
    image: '/api/static/images/wf20.jpg',
    imageRatio: 1.0,
    tag: '编辑精选',
    tagColor: '#722ED1',
    tagBg: '#F9F0FF',
    shopId: 'shop_default',
    shopName: '数码精品店',
    shopAvatar: '/api/static/images/shopdefault.jpg',
    sales: 2789,
    likes: 1456
  }
];

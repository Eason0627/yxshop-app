// 热销商品榜单数据

export interface HotRankProduct {
  rank: number;
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  sales: number;
  shopId: string;
  shopName: string;
  shopAvatar: string;
}

export const mockHotRankList: HotRankProduct[] = [
  {
    rank: 1,
    id: 'xiaomi_01',
    name: '小米14 Pro 徕卡光学 16GB+512GB',
    price: 4999,
    originalPrice: 5499,
    image: '/api/static/images/xiaomi01.jpg',
    sales: 18765,
    shopId: 'shop_xiaomi',
    shopName: '小米官方旗舰店',
    shopAvatar: '/api/static/images/xiaomiavatar.jpg',
  },
  {
    rank: 2,
    id: 'apple_01',
    name: 'iPhone 15 Pro Max 256GB 原色钛金属',
    price: 9999,
    originalPrice: 10999,
    image: '/api/static/images/apple01.jpg',
    sales: 15678,
    shopId: 'shop_apple',
    shopName: 'Apple官方旗舰店',
    shopAvatar: '/api/static/images/appleavatar.jpg',
  },
  {
    rank: 3,
    id: 'apple_03',
    name: 'AirPods Pro 2代 USB-C MagSafe',
    price: 1899,
    originalPrice: 1999,
    image: '/api/static/images/apple03.jpg',
    sales: 12456,
    shopId: 'shop_apple',
    shopName: 'Apple官方旗舰店',
    shopAvatar: '/api/static/images/appleavatar.jpg',
  },
  {
    rank: 4,
    id: 'apple_02',
    name: 'iPhone 15 128GB 粉色',
    price: 5999,
    originalPrice: 6499,
    image: '/api/static/images/apple02.jpg',
    sales: 12340,
    shopId: 'shop_apple',
    shopName: 'Apple官方旗舰店',
    shopAvatar: '/api/static/images/appleavatar.jpg',
  },
  {
    rank: 5,
    id: 'nike_02',
    name: 'Nike Air Jordan 1 Retro High OG 黑红',
    price: 1599,
    originalPrice: 1899,
    image: '/api/static/images/nike02.jpg',
    sales: 11234,
    shopId: 'shop_nike',
    shopName: 'Nike官方旗舰店',
    shopAvatar: '/api/static/images/nikeavatar.jpg',
  },
  {
    rank: 6,
    id: 'adidas_02',
    name: 'Adidas Stan Smith 经典小白鞋',
    price: 699,
    originalPrice: 899,
    image: '/api/static/images/adidas02.jpg',
    sales: 9876,
    shopId: 'shop_adidas',
    shopName: 'Adidas官方旗舰店',
    shopAvatar: '/api/static/images/adidasavatar.jpg',
  },
  {
    rank: 7,
    id: 'apple_06',
    name: 'Apple Watch Series 9 铝金属 午夜色',
    price: 2999,
    originalPrice: 3299,
    image: '/api/static/images/apple06.jpg',
    sales: 9876,
    shopId: 'shop_apple',
    shopName: 'Apple官方旗舰店',
    shopAvatar: '/api/static/images/appleavatar.jpg',
  },
  {
    rank: 8,
    id: 'nike_01',
    name: 'Nike Air Max 270 气垫跑步鞋 白蓝',
    price: 1299,
    originalPrice: 1599,
    image: '/api/static/images/nike01.jpg',
    sales: 8934,
    shopId: 'shop_nike',
    shopName: 'Nike官方旗舰店',
    shopAvatar: '/api/static/images/nikeavatar.jpg',
  },
  {
    rank: 9,
    id: 'apple_04',
    name: 'iPad Air M2 11英寸 星光色 256GB',
    price: 5599,
    originalPrice: 5999,
    image: '/api/static/images/apple04.jpg',
    sales: 8934,
    shopId: 'shop_apple',
    shopName: 'Apple官方旗舰店',
    shopAvatar: '/api/static/images/appleavatar.jpg',
  },
  {
    rank: 10,
    id: 'xiaomi_05',
    name: '小米智能手环8 Pro 血氧心率',
    price: 399,
    originalPrice: 499,
    image: '/api/static/images/xiaomi05.jpg',
    sales: 12345,
    shopId: 'shop_xiaomi',
    shopName: '小米官方旗舰店',
    shopAvatar: '/api/static/images/xiaomiavatar.jpg',
  },
];

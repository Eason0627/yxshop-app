export interface Shop {
  id: string;
  name: string;
  avatar: string;
  banner: string;
  description: string;
  tags: string[];
  rating: number;
  productCount: number;
  followers: number;
  sales: number;
  serviceScore: number;
  logisticsScore: number;
  qualityScore: number;
  products?: string[];
}

export const shops: Shop[] = [
  {
    id: 'shop_apple',
    name: 'Apple官方旗舰店',
    avatar: '/api/static/images/appleavatar.jpg',
    banner: '/api/static/images/applebanner.jpg',
    description: 'Apple官方授权旗舰店，提供iPhone、iPad、Mac等全系列产品，正品保证，全国联保。',
    tags: ['官方授权', '正品保证', '全国联保', '7天无理由'],
    rating: 4.9,
    productCount: 156,
    followers: 125678,
    sales: 89234,
    serviceScore: 4.9,
    logisticsScore: 4.8,
    qualityScore: 4.9,
    products: ['apple_01', 'apple_02', 'apple_03', 'apple_04', 'apple_05', 'apple_06', 'apple_07', 'apple_08', 'w1', 'w6', 'w11', 'w18']
  },
  {
    id: 'shop_nike',
    name: 'Nike官方旗舰店',
    avatar: '/api/static/images/nikeavatar.jpg',
    banner: '/api/static/images/nikebanner.jpg',
    description: 'Nike官方旗舰店，专业运动装备，Just Do It！提供跑步、篮球、训练等全系列运动产品。',
    tags: ['官方旗舰', '运动专业', '品质保证', '快速发货'],
    rating: 4.8,
    productCount: 234,
    followers: 98765,
    sales: 67890,
    serviceScore: 4.8,
    logisticsScore: 4.9,
    qualityScore: 4.8,
    products: ['nike_01', 'nike_02', 'nike_03', 'nike_04', 'nike_05', 'nike_06', 'nike_07', 'nike_08', 'w3', 'w16', '3', '8']
  },
  {
    id: 'shop_adidas',
    name: 'Adidas官方旗舰店',
    avatar: '/api/static/images/adidasavatar.jpg',
    banner: '/api/static/images/adidasbanner.jpg',
    description: 'Adidas官方旗舰店，Impossible is Nothing！提供专业运动鞋服，助力你的运动梦想。',
    tags: ['官方正品', '运动科技', '品质优选', '售后无忧'],
    rating: 4.7,
    productCount: 198,
    followers: 87654,
    sales: 56789,
    serviceScore: 4.7,
    logisticsScore: 4.8,
    qualityScore: 4.7,
    products: ['adidas_01', 'adidas_02', 'adidas_03', 'adidas_04', 'adidas_05', 'adidas_06', 'adidas_07', 'adidas_08', 'w9', '6']
  },
  {
    id: 'shop_xiaomi',
    name: '小米官方旗舰店',
    avatar: '/api/static/images/xiaomiavatar.jpg',
    banner: '/api/static/images/xiaomibanner.jpg',
    description: '小米官方旗舰店，为发烧而生！提供手机、智能家居、生活电器等全生态链产品。',
    tags: ['官方正品', '性价比之王', '智能生态', '全国联保'],
    rating: 4.7,
    productCount: 345,
    followers: 203456,
    sales: 156789,
    serviceScore: 4.7,
    logisticsScore: 4.8,
    qualityScore: 4.7,
    products: ['xiaomi_01', 'xiaomi_02', 'xiaomi_03', 'xiaomi_04', 'xiaomi_05', 'xiaomi_06', 'xiaomi_07', 'xiaomi_08', 'w10', 'w13']
  },
  {
    id: 'shop_default',
    name: '数码精品店',
    avatar: '/api/static/images/shopdefault.jpg',
    banner: '/api/static/images/defaultbanner.jpg',
    description: '精选数码好物，品质保证，为您提供最新最潮的数码产品和配件。',
    tags: ['精选好物', '品质保证', '快速发货', '贴心服务'],
    rating: 4.6,
    productCount: 289,
    followers: 45678,
    sales: 34567,
    serviceScore: 4.6,
    logisticsScore: 4.7,
    qualityScore: 4.6,
    products: ['digital_01', 'digital_02', 'digital_03', 'digital_04', 'digital_05', 'digital_06', 'digital_07', 'digital_08', 'w4', 'w7', 'w8', 'w12', 'w17', 'w19', 'w20', '1', '2', '4', '5', '7']
  },
  {
    id: 'shop_beauty',
    name: '美妆精品馆',
    avatar: '/api/static/images/beautyavatar.jpg',
    banner: 'https://readdy.ai/api/search-image?query=Beauty%20cosmetics%20store%20banner%20with%20luxury%20skincare%20perfume%20lipstick%20products%20on%20elegant%20gradient%20background%20from%20soft%20pink%20to%20rose%20gold%2C%20feminine%20luxury%20theme%2C%20professional%20product%20photography%2C%20clean%20composition%2C%20premium%20beauty%20aesthetic%2C%20high%20quality%2C%20sophisticated%20design&width=750&height=300&seq=beautybanner&orientation=landscape',
    description: '汇聚全球顶级美妆品牌，正品保证，专业美妆顾问在线服务，让你的美丽更出众。',
    tags: ['全球正品', '专柜同款', '美妆顾问', '7天退换'],
    rating: 4.8,
    productCount: 234,
    followers: 156789,
    sales: 98765,
    serviceScore: 4.8,
    logisticsScore: 4.7,
    qualityScore: 4.9,
    products: ['beauty_01', 'beauty_02', 'beauty_03', 'beauty_04', 'beauty_05']
  },
  {
    id: 'shop_food',
    name: '优选食品旗舰店',
    avatar: '/api/static/images/foodavatar.jpg',
    banner: 'https://readdy.ai/api/search-image?query=Premium%20food%20store%20banner%20with%20organic%20fruits%20nuts%20chocolate%20and%20healthy%20snacks%20on%20fresh%20gradient%20background%20from%20light%20green%20to%20warm%20orange%2C%20healthy%20lifestyle%20theme%2C%20professional%20food%20photography%2C%20clean%20composition%2C%20appetizing%20aesthetic%2C%20high%20quality%2C%20vibrant%20colors&width=750&height=300&seq=foodbanner&orientation=landscape',
    description: '严选全球优质食材，有机健康零食、进口美食一站购齐，新鲜直达，品质保证。',
    tags: ['严选食材', '有机健康', '进口直采', '冷链配送'],
    rating: 4.8,
    productCount: 178,
    followers: 89234,
    sales: 234567,
    serviceScore: 4.8,
    logisticsScore: 4.9,
    qualityScore: 4.8,
    products: ['food_01', 'food_02', 'food_03', 'food_04', 'food_05']
  },
  {
    id: 'shop_appliance',
    name: '家电优选旗舰店',
    avatar: 'https://readdy.ai/api/search-image?query=Home%20appliance%20store%20logo%20icon%2C%20modern%20blue%20and%20silver%20circular%20design%2C%20minimalist%20tech%20brand%20identity%2C%20professional%20logo%2C%20centered%20composition%2C%20reliable%20home%20brand%20feel&width=60&height=60&seq=applianceavatar&orientation=squarish',
    banner: 'https://readdy.ai/api/search-image?query=Home%20appliance%20store%20banner%20with%20air%20purifier%20robot%20vacuum%20coffee%20machine%20and%20smart%20TV%20on%20modern%20gradient%20background%20from%20deep%20blue%20to%20light%20cyan%2C%20smart%20home%20theme%2C%20professional%20product%20photography%2C%20clean%20composition%2C%20contemporary%20aesthetic%2C%20high%20quality%2C%20minimalist%20design&width=750&height=300&seq=appliancebanner&orientation=landscape',
    description: '精选国内外知名家电品牌，覆盖厨房、清洁、空气、影音等全品类，品质生活从这里开始。',
    tags: ['品牌正品', '全国联保', '上门安装', '以旧换新'],
    rating: 4.7,
    productCount: 267,
    followers: 67890,
    sales: 123456,
    serviceScore: 4.7,
    logisticsScore: 4.8,
    qualityScore: 4.7,
    products: ['appliance_01', 'appliance_02', 'appliance_03', 'appliance_04', 'appliance_05', 'xiaomi_02', 'xiaomi_04', 'xiaomi_06', 'digital_05']
  },
  {
    id: 'shop_book',
    name: '书香世界旗舰店',
    avatar: 'https://readdy.ai/api/search-image?query=Bookstore%20logo%20icon%2C%20elegant%20dark%20blue%20and%20gold%20circular%20design%20with%20open%20book%20symbol%2C%20minimalist%20literary%20brand%20identity%2C%20professional%20logo%2C%20centered%20composition%2C%20intellectual%20brand%20feel&width=60&height=60&seq=bookavatar&orientation=squarish',
    banner: 'https://readdy.ai/api/search-image?query=Bookstore%20banner%20with%20colorful%20hardcover%20books%20stacked%20and%20open%20on%20warm%20gradient%20background%20from%20cream%20to%20golden%20brown%2C%20literary%20lifestyle%20theme%2C%20professional%20photography%2C%20clean%20composition%2C%20intellectual%20aesthetic%2C%20high%20quality%2C%20cozy%20reading%20atmosphere%2C%20warm%20tones&width=750&height=300&seq=bookbanner&orientation=landscape',
    description: '百万册正版图书，畅销书、工具书、漫画、教材应有尽有，每日特价，书香伴你成长。',
    tags: ['正版保证', '百万书目', '每日特价', '顺丰包邮'],
    rating: 4.8,
    productCount: 345,
    followers: 112345,
    sales: 345678,
    serviceScore: 4.8,
    logisticsScore: 4.9,
    qualityScore: 4.8,
    products: ['book_01', 'book_02', 'book_03', 'book_04', 'book_05']
  },
  {
    id: 'shop_bag',
    name: '潮流箱包旗舰店',
    avatar: '/api/static/images/bagavatar.jpg',
    banner: '/api/static/images/bagbanner.jpg',
    description: '汇聚国内外知名箱包品牌，手提包、旅行箱、钱包、背包一站购齐，品质时尚两不误。',
    tags: ['品牌正品', '真皮保证', '免费刻字', '顺丰包邮'],
    rating: 4.7,
    productCount: 156,
    followers: 45678,
    sales: 67890,
    serviceScore: 4.7,
    logisticsScore: 4.8,
    qualityScore: 4.7,
    products: ['bag_01', 'bag_02', 'bag_03', 'bag_04', 'nike_07', 'adidas_08', '4']
  },
  {
    id: 'shop_life',
    name: '品质生活馆',
    avatar: '/api/static/images/lifeavatar.jpg',
    banner: 'https://readdy.ai/api/search-image?query=Lifestyle%20home%20store%20banner%20with%20scented%20candle%20storage%20organizer%20cast%20iron%20pot%20and%20bamboo%20cutting%20board%20on%20warm%20gradient%20background%20from%20cream%20to%20sage%20green%2C%20cozy%20home%20theme%2C%20professional%20product%20photography%2C%20clean%20composition%2C%20warm%20aesthetic%2C%20high%20quality%2C%20natural%20tones&width=750&height=300&seq=lifebanner&orientation=landscape',
    description: '精选高品质生活好物，香薰、收纳、厨具、家居装饰，让每一天的生活都充满仪式感。',
    tags: ['品质优选', '设计感强', '环保材质', '贴心包装'],
    rating: 4.8,
    productCount: 198,
    followers: 78901,
    sales: 89012,
    serviceScore: 4.8,
    logisticsScore: 4.7,
    qualityScore: 4.8,
    products: ['life_01', 'life_02', 'life_03', 'life_04', '5', 'adidas_07']
  },
];

export function findShop(id: string): Shop | undefined {
  return shops.find(s => s.id === id);
}

export function getShopProducts(shopId: string): string[] {
  const shop = findShop(shopId);
  return shop?.products || [];
}

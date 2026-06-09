
import { waterfallItems } from './waterfallItems';
import { mockProducts } from './products';
import {
  appleProducts,
  nikeProducts,
  adidasProducts,
  xiaomiProducts,
  digitalShopProducts,
  ShopProduct,
} from './shopProducts';

export interface ProductDetail {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  images: string[];
  tag?: string;
  tagColor?: string;
  tagBg?: string;
  sales?: number;
  rating: number;
  likes?: number;
  shopId: string;
  shopName: string;
  shopAvatar: string;
  category?: string;
  description: string;
  features: string[];
  specs: string[];
}

/**
 * Returns a safe value, falling back to a default when the value is undefined or null.
 */
function safeValue<T>(value: T | undefined, fallback: T): T {
  return value !== undefined && value !== null ? value : fallback;
}

/** 根据品类返回对应的商品详情补充信息 */
function getCategoryDefaults(category?: string): {
  description: string;
  features: string[];
  specs: string[];
} {
  switch (category) {
    case '美妆':
      return {
        description:
          '精选全球顶级美妆品牌，正品保证，专柜同款，让你的美丽更出众。采用高品质原料，温和不刺激，适合各种肤质。',
        features: ['正品保证', '温和配方', '持久效果', '专柜同款', '精美包装'],
        specs: ['规格：标准装', '适用肤质：所有肤质', '保质期：3年'],
      };
    case '食品':
      return {
        description:
          '严选全球优质食材，无添加剂，健康美味，新鲜直达。每一口都是对品质的坚守，让健康饮食成为一种享受。',
        features: ['严选食材', '无添加剂', '健康营养', '新鲜直达', '品质保证'],
        specs: ['净含量：标准装', '保质期：详见包装', '储存：阴凉干燥处'],
      };
    case '家电':
      return {
        description:
          '精选知名品牌家电，品质可靠，节能环保，全国联保。智能科技融入日常生活，让家居生活更便捷舒适。',
        features: ['品牌正品', '节能认证', '全国联保', '上门安装', '智能控制'],
        specs: ['电压：220V/50Hz', '保修：1年整机', '包装：原厂包装'],
      };
    case '图书':
      return {
        description:
          '正版图书，内容权威，印刷精良。无论是知识充电还是休闲阅读，都能在这里找到心仪的好书。',
        features: ['正版保证', '印刷精良', '内容权威', '顺丰包邮', '支持退换'],
        specs: ['装帧：详见商品', '语言：中文', '出版社：正规出版社'],
      };
    case '箱包':
      return {
        description:
          '精选优质皮革与面料，做工精细，五金配件耐用，时尚与实用完美结合，彰显品味生活。',
        features: ['优质材料', '精细做工', '耐用五金', '时尚设计', '大容量'],
        specs: ['材质：详见商品', '颜色：详见商品', '尺寸：详见商品'],
      };
    case '生活':
      return {
        description:
          '精选高品质生活好物，注重设计感与实用性，环保材质，让每一天的生活都充满仪式感与美好。',
        features: ['高品质材料', '精致设计', '环保材质', '实用耐用', '精美包装'],
        specs: ['材质：详见商品', '尺寸：详见商品', '颜色：详见商品'],
      };
    default:
      return {
        description:
          '这是一款精心设计的优质商品，采用高品质材料制作，注重每一个细节。无论是日常使用还是送礼都是不错的选择。',
        features: ['高品质材料', '精致工艺', '人性化设计', '超长质保'],
        specs: ['颜色：默认款', '尺码：标准', '包装：官方标配'],
      };
  }
}

/* ---------- Waterfall products ---------- */
const waterfallProductDetails: ProductDetail[] = waterfallItems
  .filter(item => item.type !== 'ad')
  .map(item => ({
    id: item.id,
    name: item.name,
    price: item.price,
    originalPrice: item.originalPrice,
    image: item.image,
    images: [item.image, item.image, item.image],
    tag: item.tag,
    tagColor: item.tagColor,
    tagBg: item.tagBg,
    sales: safeValue(item.sales, 0),
    rating: 4.8,
    likes: item.likes,
    shopId: safeValue(item.shopId, 'shop_default'),
    shopName: safeValue(item.shopName, '数码精品店'),
    shopAvatar: safeValue(
      item.shopAvatar,
      '/api/static/images/shopdefault.jpg'
    ),
    ...getCategoryDefaults(undefined),
  }));

/* ---------- Mock products ---------- */
const mockProductDetails: ProductDetail[] = mockProducts.map(item => {
  const defaults = getCategoryDefaults(item.category);
  return {
    id: item.id,
    name: item.name,
    price: item.price,
    originalPrice: item.originalPrice,
    image: item.image,
    images: [item.image, item.image, item.image],
    sales: item.sales,
    rating: item.rating,
    category: item.category,
    shopId: item.shopId,
    shopName: item.shopName,
    shopAvatar: item.shopAvatar,
    description: defaults.description,
    features: defaults.features,
    specs: defaults.specs,
  };
});

/* ---------- Shop products ---------- */
const allShopProducts: ShopProduct[] = [
  ...appleProducts,
  ...nikeProducts,
  ...adidasProducts,
  ...xiaomiProducts,
  ...digitalShopProducts,
];

const shopProductDetails: ProductDetail[] = allShopProducts.map(item => ({
  id: item.id,
  name: item.name,
  price: item.price,
  originalPrice: item.originalPrice,
  image: item.image,
  images: [item.image, item.image, item.image],
  tag: item.tag,
  tagColor: item.tagColor,
  tagBg: item.tagBg,
  sales: item.sales,
  rating: item.rating,
  category: item.category,
  shopId: item.shopId,
  shopName: item.shopName,
  shopAvatar: item.shopAvatar,
  description:
    item.description ?? getCategoryDefaults(item.category).description,
  features: item.features ?? getCategoryDefaults(item.category).features,
  specs: item.specs ?? getCategoryDefaults(item.category).specs,
}));

/* ---------- Exported data ---------- */
export const allProducts: ProductDetail[] = [
  ...shopProductDetails,
  ...waterfallProductDetails,
  ...mockProductDetails,
];

/**
 * Finds a product by its ID.
 * Returns undefined if the ID is empty or the product is not found.
 */
export function findProduct(id: string): ProductDetail | undefined {
  if (!id) {
    console.warn('findProduct called with empty id');
    return undefined;
  }
  return allProducts.find(p => p.id === id);
}

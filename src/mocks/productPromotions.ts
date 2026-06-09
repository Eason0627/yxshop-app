import { promotions } from './promotions';

// 商品参与的活动映射
export const productPromotions: Record<string, string[]> = {
  // Apple 产品
  'apple_01': ['promo_double11', 'promo_new_product', 'promo_vip_exclusive'],
  'apple_02': ['promo_double11', 'promo_vip_exclusive', 'promo_free_shipping'],
  'apple_03': ['promo_new_product', 'promo_brand_day', 'promo_vip_exclusive'],
  'apple_04': ['promo_double11', 'promo_flash_sale', 'promo_free_shipping'],
  'apple_05': ['promo_vip_exclusive', 'promo_brand_day', 'promo_free_shipping'],
  'apple_06': ['promo_double11', 'promo_new_product', 'promo_flash_sale'],
  'apple_07': ['promo_brand_day', 'promo_vip_exclusive', 'promo_free_shipping'],
  'apple_08': ['promo_double11', 'promo_vip_exclusive', 'promo_student'],
  
  // Nike 产品
  'nike_01': ['promo_double11', 'promo_brand_day', 'promo_vip_exclusive'],
  'nike_02': ['promo_flash_sale', 'promo_vip_exclusive', 'promo_free_shipping'],
  'nike_03': ['promo_double11', 'promo_new_product', 'promo_student'],
  'nike_04': ['promo_brand_day', 'promo_vip_exclusive', 'promo_free_shipping'],
  'nike_05': ['promo_double11', 'promo_flash_sale', 'promo_vip_exclusive'],
  'nike_06': ['promo_new_product', 'promo_vip_exclusive', 'promo_free_shipping'],
  'nike_07': ['promo_double11', 'promo_brand_day', 'promo_student'],
  'nike_08': ['promo_vip_exclusive', 'promo_free_shipping', 'promo_flash_sale'],
  
  // Adidas 产品
  'adidas_01': ['promo_double11', 'promo_brand_day', 'promo_vip_exclusive'],
  'adidas_02': ['promo_flash_sale', 'promo_vip_exclusive', 'promo_free_shipping'],
  'adidas_03': ['promo_double11', 'promo_new_product', 'promo_student'],
  'adidas_04': ['promo_brand_day', 'promo_vip_exclusive', 'promo_free_shipping'],
  'adidas_05': ['promo_double11', 'promo_flash_sale', 'promo_vip_exclusive'],
  'adidas_06': ['promo_new_product', 'promo_vip_exclusive', 'promo_free_shipping'],
  'adidas_07': ['promo_double11', 'promo_brand_day', 'promo_student'],
  'adidas_08': ['promo_vip_exclusive', 'promo_free_shipping', 'promo_flash_sale'],
  
  // 小米产品
  'xiaomi_01': ['promo_double11', 'promo_new_product', 'promo_vip_exclusive'],
  'xiaomi_02': ['promo_flash_sale', 'promo_brand_day', 'promo_free_shipping'],
  'xiaomi_03': ['promo_double11', 'promo_vip_exclusive', 'promo_student'],
  'xiaomi_04': ['promo_brand_day', 'promo_new_product', 'promo_free_shipping'],
  'xiaomi_05': ['promo_double11', 'promo_flash_sale', 'promo_vip_exclusive'],
  'xiaomi_06': ['promo_vip_exclusive', 'promo_brand_day', 'promo_free_shipping'],
  'xiaomi_07': ['promo_double11', 'promo_new_product', 'promo_student'],
  'xiaomi_08': ['promo_flash_sale', 'promo_vip_exclusive', 'promo_free_shipping'],
  
  // 美妆产品
  'beauty_01': ['promo_double11', 'promo_new_product', 'promo_vip_exclusive'],
  'beauty_02': ['promo_flash_sale', 'promo_brand_day', 'promo_free_shipping'],
  'beauty_03': ['promo_double11', 'promo_vip_exclusive', 'promo_student'],
  'beauty_04': ['promo_brand_day', 'promo_new_product', 'promo_free_shipping'],
  'beauty_05': ['promo_double11', 'promo_flash_sale', 'promo_vip_exclusive'],
  
  // 食品产品
  'food_01': ['promo_double11', 'promo_vip_exclusive', 'promo_free_shipping'],
  'food_02': ['promo_flash_sale', 'promo_brand_day', 'promo_vip_exclusive'],
  'food_03': ['promo_double11', 'promo_new_product', 'promo_student'],
  'food_04': ['promo_vip_exclusive', 'promo_brand_day', 'promo_free_shipping'],
  'food_05': ['promo_double11', 'promo_flash_sale', 'promo_vip_exclusive'],
  
  // 家电产品
  'appliance_01': ['promo_double11', 'promo_new_product', 'promo_vip_exclusive'],
  'appliance_02': ['promo_flash_sale', 'promo_brand_day', 'promo_free_shipping'],
  'appliance_03': ['promo_double11', 'promo_vip_exclusive', 'promo_student'],
  'appliance_04': ['promo_brand_day', 'promo_new_product', 'promo_free_shipping'],
  'appliance_05': ['promo_double11', 'promo_flash_sale', 'promo_vip_exclusive'],
  
  // 图书产品
  'book_01': ['promo_double11', 'promo_vip_exclusive', 'promo_free_shipping'],
  'book_02': ['promo_flash_sale', 'promo_brand_day', 'promo_student'],
  'book_03': ['promo_double11', 'promo_new_product', 'promo_vip_exclusive'],
  'book_04': ['promo_vip_exclusive', 'promo_brand_day', 'promo_free_shipping'],
  'book_05': ['promo_double11', 'promo_flash_sale', 'promo_student'],
  
  // 箱包产品
  'bag_01': ['promo_double11', 'promo_new_product', 'promo_vip_exclusive'],
  'bag_02': ['promo_flash_sale', 'promo_brand_day', 'promo_free_shipping'],
  'bag_03': ['promo_double11', 'promo_vip_exclusive', 'promo_student'],
  'bag_04': ['promo_brand_day', 'promo_new_product', 'promo_free_shipping'],
  
  // 生活产品
  'life_01': ['promo_double11', 'promo_vip_exclusive', 'promo_free_shipping'],
  'life_02': ['promo_flash_sale', 'promo_brand_day', 'promo_vip_exclusive'],
  'life_03': ['promo_double11', 'promo_new_product', 'promo_student'],
  'life_04': ['promo_vip_exclusive', 'promo_brand_day', 'promo_free_shipping'],
  
  // 数码产品
  'digital_01': ['promo_double11', 'promo_new_product', 'promo_vip_exclusive'],
  'digital_02': ['promo_flash_sale', 'promo_vip_exclusive', 'promo_free_shipping'],
  'digital_03': ['promo_double11', 'promo_brand_day', 'promo_student'],
  'digital_04': ['promo_vip_exclusive', 'promo_new_product', 'promo_free_shipping'],
  'digital_05': ['promo_double11', 'promo_flash_sale', 'promo_vip_exclusive'],
  'digital_06': ['promo_brand_day', 'promo_vip_exclusive', 'promo_free_shipping'],
  'digital_07': ['promo_double11', 'promo_new_product', 'promo_student'],
  'digital_08': ['promo_flash_sale', 'promo_vip_exclusive', 'promo_free_shipping'],
  
  // 瀑布流商品
  'w1': ['promo_double11', 'promo_new_product', 'promo_vip_exclusive'],
  'w3': ['promo_flash_sale', 'promo_brand_day', 'promo_vip_exclusive'],
  'w4': ['promo_double11', 'promo_vip_exclusive', 'promo_free_shipping'],
  'w6': ['promo_brand_day', 'promo_new_product', 'promo_student'],
  'w7': ['promo_double11', 'promo_flash_sale', 'promo_vip_exclusive'],
  'w8': ['promo_vip_exclusive', 'promo_brand_day', 'promo_free_shipping'],
  'w9': ['promo_double11', 'promo_new_product', 'promo_student'],
  'w10': ['promo_flash_sale', 'promo_vip_exclusive', 'promo_free_shipping'],
  'w11': ['promo_double11', 'promo_brand_day', 'promo_vip_exclusive'],
  'w12': ['promo_new_product', 'promo_vip_exclusive', 'promo_free_shipping'],
  'w13': ['promo_double11', 'promo_flash_sale', 'promo_student'],
  'w16': ['promo_brand_day', 'promo_vip_exclusive', 'promo_free_shipping'],
  'w17': ['promo_double11', 'promo_new_product', 'promo_vip_exclusive'],
  'w18': ['promo_flash_sale', 'promo_vip_exclusive', 'promo_free_shipping'],
  'w19': ['promo_double11', 'promo_brand_day', 'promo_student'],
  'w20': ['promo_vip_exclusive', 'promo_new_product', 'promo_free_shipping'],
  
  // 其他商品
  '1': ['promo_double11', 'promo_vip_exclusive', 'promo_free_shipping'],
  '2': ['promo_flash_sale', 'promo_brand_day', 'promo_vip_exclusive'],
  '3': ['promo_double11', 'promo_new_product', 'promo_student'],
  '4': ['promo_brand_day', 'promo_vip_exclusive', 'promo_free_shipping'],
  '5': ['promo_double11', 'promo_flash_sale', 'promo_vip_exclusive'],
  '6': ['promo_vip_exclusive', 'promo_brand_day', 'promo_free_shipping'],
  '7': ['promo_double11', 'promo_new_product', 'promo_student'],
  '8': ['promo_flash_sale', 'promo_vip_exclusive', 'promo_free_shipping']
};

// 获取商品最优活动优惠金额（不可叠加，取最大值）
export function getBestPromotion(productId: string, price: number): {
  promotion: typeof promotions[0] | null;
  discountAmount: number;
} {
  const promoIds = productPromotions[productId] || [];
  
  if (promoIds.length === 0) {
    return { promotion: null, discountAmount: 0 };
  }
  
  let maxDiscount = 0;
  let bestPromo = null;
  
  for (const promoId of promoIds) {
    const promo = promotions.find(p => p.id === promoId);
    if (!promo) continue;
    
    let discountAmount = 0;
    
    if (promo.type === 'discount') {
      // 直降类型
      discountAmount = promo.discount;
    } else if (promo.type === 'threshold') {
      // 满减类型，需要判断是否达到门槛
      if (price >= (promo.threshold || 0)) {
        discountAmount = promo.discount;
      }
    } else if (promo.type === 'shipping') {
      // 包邮类型
      if (price >= (promo.threshold || 0)) {
        discountAmount = promo.discount;
      }
    }
    
    if (discountAmount > maxDiscount) {
      maxDiscount = discountAmount;
      bestPromo = promo;
    }
  }
  
  return { promotion: bestPromo, discountAmount: maxDiscount };
}

// 获取商品所有可参与的活动
export function getProductPromotions(productId: string) {
  const promoIds = productPromotions[productId] || [];
  return promotions.filter(p => promoIds.includes(p.id));
}

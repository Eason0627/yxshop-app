import type { AppProductVo, BannerVo, ID, PageResult } from '../types/backend';
import type { WaterfallItem } from '../types/waterfall';

export function pageRecords<T>(page: PageResult<T> | T[] | null | undefined): T[] {
  if (!page) return [];
  if (Array.isArray(page)) return page;
  return page.records || page.list || page.rows || [];
}

export function parseJsonArray(value?: string): string[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return value.split(',').map((item) => item.trim()).filter(Boolean);
  }
}

export function parseTextList(value?: string): string[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) return parsed.map(String);
  } catch {
    // 文本列表允许后端返回换行、分号或逗号分隔。
  }
  return value.split(/[\n；;,]/).map((item) => item.trim()).filter(Boolean);
}

export function productMainImage(product: AppProductVo) {
  return product.mainImage || parseJsonArray(product.images)[0] || '';
}

export function productImages(product: AppProductVo) {
  const images = parseJsonArray(product.images);
  const mainImage = productMainImage(product);
  if (images.length > 0) return images;
  return mainImage ? [mainImage] : [];
}

export function toWaterfallItem(product: AppProductVo, index = 0): WaterfallItem {
  return {
    id: String(product.id),
    type: index % 5 === 0 ? 'guessLike' : 'product',
    name: product.name,
    price: Number(product.price || 0),
    originalPrice: product.originalPrice === undefined ? undefined : Number(product.originalPrice),
    image: productMainImage(product),
    imageRatio: 1.05 + (index % 3) * 0.12,
    tag: product.tag,
    tagColor: product.tagColor,
    tagBg: product.tagBg,
    sales: product.sales || 0,
    rating: Number(product.rating || 0),
    likes: product.likes || 0,
    shopId: product.shopId === undefined ? undefined : String(product.shopId),
    shopName: product.shopName,
    shopAvatar: product.shopLogo,
  };
}

export function toBannerItem(banner: BannerVo): { id: ID; image: string; title: string } {
  return {
    id: banner.id,
    image: banner.image,
    title: banner.title,
  };
}

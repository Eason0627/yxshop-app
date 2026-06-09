
export interface SpecOption {
  label: string;
  values: string[];
}

export interface ProductSpecConfig {
  category: string;
  keywords: string[];
  specGroups: SpecOption[];
}

export const specConfigs: ProductSpecConfig[] = [
  {
    category: '手表',
    keywords: ['手表', '手环', 'Watch'],
    specGroups: [
      { label: '颜色', values: ['曜石黑', '星光银', '午夜蓝', '玫瑰金'] },
      { label: '表带', values: ['硅胶表带', '不锈钢表带', '编织表带', '皮质表带'] },
    ],
  },
  {
    category: '耳机',
    keywords: ['耳机', '耳塞', 'AirPods', 'Earbuds'],
    specGroups: [
      { label: '颜色', values: ['珍珠白', '午夜黑', '天空蓝', '薰衣草紫'] },
      { label: '版本', values: ['标准版', '降噪版', 'Pro版'] },
    ],
  },
  {
    category: '鞋类',
    keywords: ['跑鞋', '运动鞋', '鞋', 'Shoes'],
    specGroups: [
      { label: '颜色', values: ['经典黑白', '深海蓝', '樱花粉', '荧光绿'] },
      { label: '尺码', values: ['38', '39', '40', '41', '42', '43', '44'] },
    ],
  },
  {
    category: '包袋',
    keywords: ['双肩包', '背包', '手提包', '箱包'],
    specGroups: [
      { label: '颜色', values: ['深空灰', '藏青蓝', '卡其色', '墨绿色'] },
      { label: '容量', values: ['小号 15L', '中号 25L', '大号 35L'] },
    ],
  },
  {
    category: '杯壶',
    keywords: ['保温杯', '水杯', '杯'],
    specGroups: [
      { label: '颜色', values: ['星空黑', '冰川蓝', '樱花粉', '抹茶绿'] },
      { label: '容量', values: ['350ml', '500ml', '750ml'] },
    ],
  },
  {
    category: '瑜伽',
    keywords: ['瑜伽垫', '瑜伽'],
    specGroups: [
      { label: '颜色', values: ['薰衣草紫', '天空蓝', '樱花粉', '薄荷绿'] },
      { label: '厚度', values: ['6mm 入门款', '8mm 舒适款', '10mm 加厚款'] },
    ],
  },
  {
    category: '键盘',
    keywords: ['键盘', '机械键盘'],
    specGroups: [
      { label: '颜色', values: ['暗夜黑', '冰晶白', '复古灰绿'] },
      { label: '轴体', values: ['青轴 清脆段落', '红轴 线性轻柔', '茶轴 轻微段落', '银轴 极速触发'] },
    ],
  },
  {
    category: '健身',
    keywords: ['哑铃', '健身', '器材'],
    specGroups: [
      { label: '颜色', values: ['经典黑', '深灰色', '军绿色'] },
      { label: '重量', values: ['5kg 入门', '10kg 进阶', '15kg 挑战', '20kg 专业'] },
    ],
  },
  {
    category: '手机',
    keywords: ['手机', 'iPhone', 'Phone', '小米'],
    specGroups: [
      { label: '颜色', values: ['午夜色', '星光色', '远峰蓝', '原野绿'] },
      { label: '存储', values: ['128GB', '256GB', '512GB', '1TB'] },
    ],
  },
  {
    category: '平板',
    keywords: ['iPad', '平板'],
    specGroups: [
      { label: '颜色', values: ['深空灰', '银色', '星光色'] },
      { label: '存储', values: ['64GB', '256GB', '512GB'] },
    ],
  },
  {
    category: '净化器',
    keywords: ['净化器', '空气'],
    specGroups: [
      { label: '颜色', values: ['珍珠白', '太空灰'] },
      { label: '型号', values: ['标准版', 'Pro版', 'Max版'] },
    ],
  },
  {
    category: '默认',
    keywords: [],
    specGroups: [
      { label: '颜色', values: ['默认色', '黑色', '白色', '蓝色'] },
      { label: '规格', values: ['标准款', '升级款', '豪华款'] },
    ],
  },
];

export function getSpecsForProduct(productName: string): SpecOption[] {
  for (const config of specConfigs) {
    if (config.keywords.some((kw) => productName.includes(kw))) {
      return config.specGroups;
    }
  }
  return specConfigs[specConfigs.length - 1].specGroups;
}

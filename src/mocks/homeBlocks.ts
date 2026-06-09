export const mockHotSaleProducts = [
  {
    id: 'hot1',
    name: 'iPhone 15 Pro Max',
    price: 9999,
    image: '/api/static/images/hotsale1.jpg',
    rank: 1,
    sales: 15678
  },
  {
    id: 'hot2',
    name: 'AirPods Pro 2代',
    price: 1899,
    image: '/api/static/images/hotsale2.jpg',
    rank: 2,
    sales: 12456
  },
  {
    id: 'hot3',
    name: 'iPad Air 5 平板电脑',
    price: 4799,
    image: '/api/static/images/hotsale3.jpg',
    rank: 3,
    sales: 8934
  },
  {
    id: 'hot4',
    name: 'MacBook Pro 14英寸',
    price: 15999,
    image: '/api/static/images/hotsale4.jpg',
    rank: 4,
    sales: 6789
  }
];

export const mockAdBanners = [
  {
    id: 'ad1',
    title: '限时秒杀',
    subtitle: '全场5折起 错过再等一年',
    image: '/api/static/images/adbanner1.jpg',
    link: '/activity/flash-sale'
  },
  {
    id: 'ad2',
    title: '新品首发',
    subtitle: '科技新品抢先体验',
    image: 'https://readdy.ai/api/search-image?query=New%20product%20launch%20promotional%20banner%20with%20futuristic%20tech%20elements%2C%20cool%20blue%20to%20purple%20gradient%20background%2C%20modern%20minimalist%20design%2C%20professional%20advertising%20composition%2C%20high%20resolution%2C%20sleek%20aesthetic%2C%20innovation%20theme%2C%20clean%20layout%2C%20premium%20feel%2C%20contemporary%20style&width=750&height=375&seq=adbanner2&orientation=landscape',
    link: '/activity/new-arrival'
  }
];

export const mockBrandZone = {
  shopId: 'shop_nike',
  brandName: 'Nike 官方旗舰',
  brandImage: '/api/static/images/brandzone1.jpg',
  products: [
    {
      id: 'nike_01',
      name: 'Air Max 270 运动鞋',
      price: 1299,
      image: '/api/static/images/brandprod1.jpg'
    },
    {
      id: 'nike_02',
      name: 'Dri-FIT 运动T恤',
      price: 299,
      image: '/api/static/images/brandprod2.jpg'
    }
  ]
};

export const mockRecommendProducts = [
  {
    id: 'rec1',
    name: '索尼降噪耳机 WH-1000XM5',
    price: 2499,
    originalPrice: 2999,
    image: '/api/static/images/recommend1.jpg',
    category: '数码',
    sales: 4521,
    rating: 4.9
  },
  {
    id: 'rec2',
    name: '小米空气净化器 Pro',
    price: 1499,
    originalPrice: 1799,
    image: '/api/static/images/recommend2.jpg',
    category: '家电',
    sales: 3678,
    rating: 4.7
  },
  {
    id: 'rec3',
    name: '戴森吹风机 HD15',
    price: 2990,
    originalPrice: 3490,
    image: '/api/static/images/recommend3.jpg',
    category: '生活',
    sales: 5234,
    rating: 4.8
  },
  {
    id: 'rec4',
    name: '罗技无线鼠标 MX Master',
    price: 699,
    originalPrice: 899,
    image: '/api/static/images/recommend4.jpg',
    category: '数码',
    sales: 2890,
    rating: 4.6
  },
  {
    id: 'rec5',
    name: 'Kindle Paperwhite 电子书',
    price: 998,
    originalPrice: 1298,
    image: '/api/static/images/recommend5.jpg',
    category: '图书',
    sales: 4123,
    rating: 4.7
  },
  {
    id: 'rec6',
    name: '飞利浦电动牙刷',
    price: 599,
    originalPrice: 799,
    image: '/api/static/images/recommend6.jpg',
    category: '生活',
    sales: 6789,
    rating: 4.8
  }
];

export const mockSelectedProducts = [
  {
    id: 'sel1',
    name: '华为 MatePad Pro 平板',
    price: 3999,
    originalPrice: 4599,
    image: '/api/static/images/selected1.jpg',
    category: '数码',
    sales: 3456,
    rating: 4.7
  },
  {
    id: 'sel2',
    name: 'Bose 音响 SoundLink',
    price: 1899,
    originalPrice: 2299,
    image: '/api/static/images/selected2.jpg',
    category: '数码',
    sales: 2789,
    rating: 4.8
  },
  {
    id: 'sel3',
    name: 'Adidas 运动套装',
    price: 599,
    originalPrice: 899,
    image: '/api/static/images/selected3.jpg',
    category: '运动',
    sales: 4567,
    rating: 4.6
  },
  {
    id: 'sel4',
    name: '膳魔师保温杯 500ml',
    price: 299,
    originalPrice: 399,
    image: '/api/static/images/selected4.jpg',
    category: '生活',
    sales: 5678,
    rating: 4.9
  }
];

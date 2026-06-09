export interface CartItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  quantity: number;
  selected: boolean;
  shopId: string;
  shopName: string;
  spec?: string;
}

export const mockCartItems: CartItem[] = [
  {
    id: 'cart1',
    productId: 'w1',
    name: 'iPhone 15 Pro Max 256GB 原色钛金属',
    price: 9999,
    originalPrice: 10999,
    image: '/api/static/images/wf1.jpg',
    quantity: 1,
    selected: true,
    shopId: 'shop_apple',
    shopName: 'Apple官方旗舰店',
    spec: '原色钛金属 256GB'
  },
  {
    id: 'cart2',
    productId: 'w2',
    name: '无线蓝牙耳机 主动降噪 长续航40h',
    price: 399,
    originalPrice: 599,
    image: '/api/static/images/wf2.jpg',
    quantity: 2,
    selected: true,
    shopId: 'shop_default',
    shopName: '数码精品店',
    spec: '白色'
  },
  {
    id: 'cart3',
    productId: 'w3',
    name: 'Nike Air Max 270 气垫跑步鞋',
    price: 1299,
    originalPrice: 1599,
    image: '/api/static/images/wf3.jpg',
    quantity: 1,
    selected: false,
    shopId: 'shop_nike',
    shopName: 'Nike官方旗舰店',
    spec: '白蓝配色 42码'
  }
];

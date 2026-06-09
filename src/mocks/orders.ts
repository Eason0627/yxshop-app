export const orders = [
  {
    id: 'ORD1735891234567',
    orderNumber: 'ORD1735891234567',
    status: 'pending_payment',
    statusText: '待付款',
    createTime: '2024-01-15 14:30:25',
    expireTime: Date.now() + 15 * 60 * 1000,
    totalAmount: 299.00,
    shopId: 'shop_food',
    items: [
      {
        id: 1,
        name: '有机草莓 新鲜水果 甜度高 500g装',
        image: '/api/static/images/order1item1.jpg',
        specs: '500g/盒',
        quantity: 2,
        price: 89.00
      },
      {
        id: 2,
        name: '进口蓝莓 新鲜采摘 颗粒饱满 125g',
        image: '/api/static/images/order1item2.jpg',
        specs: '125g/盒',
        quantity: 1,
        price: 121.00
      }
    ]
  },
  {
    id: 'ORD1735801234567',
    orderNumber: 'ORD1735801234567',
    status: 'pending_shipment',
    statusText: '待发货',
    createTime: '2024-01-14 10:15:42',
    totalAmount: 156.00,
    shopId: 'shop_food',
    items: [
      {
        id: 3,
        name: '新西兰奇异果 绿心猕猴桃 12个装',
        image: '/api/static/images/order2item1.jpg',
        specs: '12个/盒',
        quantity: 1,
        price: 156.00
      }
    ]
  },
  {
    id: 'ORD1735711234567',
    orderNumber: 'ORD1735711234567',
    status: 'pending_receipt',
    statusText: '待收货',
    createTime: '2024-01-13 16:22:18',
    totalAmount: 428.00,
    shopId: 'shop_food',
    items: [
      {
        id: 4,
        name: '智利车厘子 JJ级 新鲜进口 1kg礼盒装',
        image: '/api/static/images/order3item1.jpg',
        specs: '1kg/盒',
        quantity: 1,
        price: 268.00
      },
      {
        id: 5,
        name: '泰国金枕榴莲 新鲜现摘 2-3kg',
        image: '/api/static/images/order3item2.jpg',
        specs: '2.5kg/个',
        quantity: 1,
        price: 160.00
      }
    ]
  },
  {
    id: 'ORD1735621234567',
    orderNumber: 'ORD1735621234567',
    status: 'pending_review',
    statusText: '待评价',
    createTime: '2024-01-12 09:45:33',
    totalAmount: 198.00,
    shopId: 'shop_food',
    items: [
      {
        id: 6,
        name: '海南金煌芒果 大果 香甜多汁 5斤装',
        image: '/api/static/images/order4item1.jpg',
        specs: '5斤/箱',
        quantity: 1,
        price: 198.00
      }
    ]
  },
  {
    id: 'ORD1735531234567',
    orderNumber: 'ORD1735531234567',
    status: 'completed',
    statusText: '已完成',
    createTime: '2024-01-10 11:20:15',
    totalAmount: 345.00,
    shopId: 'shop_apple',
    items: [
      {
        id: 7,
        name: '澳洲牛油果 新鲜进口 6个装',
        image: '/api/static/images/order5item1.jpg',
        specs: '6个/盒',
        quantity: 2,
        price: 128.00
      },
      {
        id: 8,
        name: '云南石榴 红心甜石榴 4个装',
        image: '/api/static/images/order5item2.jpg',
        specs: '4个/盒',
        quantity: 1,
        price: 89.00
      }
    ]
  },
  {
    id: 'ORD1735441234567',
    orderNumber: 'ORD1735441234567',
    status: 'pending_payment',
    statusText: '待付款',
    createTime: '2024-01-09 15:55:08',
    expireTime: Date.now() + 28 * 60 * 1000,
    totalAmount: 178.00,
    shopId: 'shop_nike',
    items: [
      {
        id: 9,
        name: '山东烟台红富士苹果 脆甜多汁 5斤装',
        image: '/api/static/images/order6item1.jpg',
        specs: '5斤/箱',
        quantity: 1,
        price: 178.00
      }
    ]
  },
  {
    id: 'ORD1735351234567',
    orderNumber: 'ORD1735351234567',
    status: 'pending_shipment',
    statusText: '待发货',
    createTime: '2024-01-08 13:40:52',
    totalAmount: 256.00,
    shopId: 'shop_xiaomi',
    items: [
      {
        id: 10,
        name: '越南红心火龙果 新鲜进口 6个装',
        image: '/api/static/images/order7item1.jpg',
        specs: '6个/盒',
        quantity: 2,
        price: 128.00
      }
    ]
  },
  {
    id: 'ORD1735261234567',
    orderNumber: 'ORD1735261234567',
    status: 'pending_receipt',
    statusText: '待收货',
    createTime: '2024-01-07 08:30:20',
    totalAmount: 389.00,
    shopId: 'shop_beauty',
    items: [
      {
        id: 11,
        name: '日本晴王青提 无籽葡萄 高端礼盒装',
        image: '/api/static/images/order8item1.jpg',
        specs: '500g/盒',
        quantity: 1,
        price: 389.00
      }
    ]
  },
  {
    id: 'ORD1735171234567',
    orderNumber: 'ORD1735171234567',
    status: 'pending_review',
    statusText: '待评价',
    createTime: '2024-01-06 19:12:45',
    totalAmount: 215.00,
    shopId: 'shop_default',
    items: [
      {
        id: 12,
        name: '台湾凤梨 金钻菠萝 香甜多汁 2个装',
        image: '/api/static/images/order9item1.jpg',
        specs: '2个/箱',
        quantity: 1,
        price: 215.00
      }
    ]
  },
  {
    id: 'ORD1735081234567',
    orderNumber: 'ORD1735081234567',
    status: 'completed',
    statusText: '已完成',
    createTime: '2024-01-05 12:08:30',
    totalAmount: 167.00,
    shopId: 'shop_life',
    items: [
      {
        id: 13,
        name: '新疆库尔勒香梨 皮薄多汁 5斤装',
        image: '/api/static/images/order10item1.jpg',
        specs: '5斤/箱',
        quantity: 1,
        price: 167.00
      }
    ]
  }
];

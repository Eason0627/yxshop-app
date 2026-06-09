
export interface Review {
  id: string;
  userName: string;
  avatar: string;
  rating: number;
  content: string;
  images?: string[];
  date: string;
  specs?: string;
  likes: number;
}

export const mockReviews: Review[] = [
  {
    id: 'r1',
    userName: '数码爱好者',
    avatar: '/api/static/images/reviewav1.jpg',
    rating: 5,
    content: '非常满意！做工精致，手感很好，性能也很强劲。物流很快，包装也很用心，推荐购买！',
    images: [
      '/api/static/images/revimg1.jpg',
      '/api/static/images/revimg2.jpg'
    ],
    date: '2024-12-10',
    specs: '默认款 / 标准',
    likes: 128
  },
  {
    id: 'r2',
    userName: '小红花',
    avatar: '/api/static/images/reviewav2.jpg',
    rating: 5,
    content: '颜值很高，质量也不错，朋友看了都说好看。价格也很合适，性价比很高。',
    date: '2024-12-08',
    specs: '默认款 / 标准',
    likes: 86
  },
  {
    id: 'r3',
    userName: '理性消费',
    avatar: '/api/static/images/reviewav3.jpg',
    rating: 4,
    content: '整体还不错，用了一段时间感觉很稳定。就是包装可以再精致一点，其他都很满意。',
    images: [
      '/api/static/images/revimg3.jpg'
    ],
    date: '2024-12-05',
    specs: '默认款 / 标准',
    likes: 45
  },
  {
    id: 'r4',
    userName: '快乐购物',
    avatar: '/api/static/images/reviewav4.jpg',
    rating: 5,
    content: '第二次购买了，品质一如既往的好！客服态度也很好，有问必答，五星好评！',
    date: '2024-12-02',
    likes: 67
  },
  {
    id: 'r5',
    userName: '科技控',
    avatar: '/api/static/images/reviewav5.jpg',
    rating: 4,
    content: '做工不错，细节处理得很好。使用体验流畅，值得推荐给朋友。',
    date: '2024-11-28',
    specs: '默认款 / 标准',
    likes: 33
  }
];

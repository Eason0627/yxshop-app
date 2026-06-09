# YXShop 移动端 H5

基于 **React 19 + TypeScript + Tailwind CSS** 构建的电商平台移动端前台，对标主流电商 App 体验，支持商品浏览、购物车、下单、社区内容等完整购物流程。

## 技术栈

| 分类 | 技术 |
|------|------|
| 框架 | React 19、TypeScript |
| 样式 | Tailwind CSS |
| 路由 | React Router 7 |
| 国际化 | i18next（中/英双语） |
| 图表 | Recharts |
| 图标 | Lucide React |
| 构建工具 | Vite |

## 页面模块

```
pages/
├── home/          # 首页（Banner/分类/商品瀑布流/热销榜/短视频）
│   ├── detail/    # 商品详情（规格选择/评价/推荐）
│   ├── search/    # 搜索
│   ├── shop/      # 店铺页
│   └── category/  # 分类浏览
├── cart/          # 购物车
│   └── order/     # 下单流程（确认 → 支付 → 成功）
├── discover/      # 发现（活动/品牌/话题/排行榜/帖子）
├── messages/      # 消息（会话列表/聊天/客服）
└── profile/       # 个人中心
    ├── orders/    # 订单（列表/详情/物流/售后）
    ├── address/   # 收货地址
    ├── coupons/   # 优惠券
    ├── points-mall/ # 积分商城
    ├── favorites/ # 收藏
    ├── checkin/   # 签到
    └── settings/  # 设置（安全/密码/手机号）
```

## 快速启动

### 环境要求

- Node.js 18+
- npm

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

### 生产构建

```bash
npm run build
```

### Docker 启动

```bash
docker build -t yxshop-app .
docker run -p 80:80 yxshop-app
```

## 配置

复制 `.env` 并按需修改后端接口地址：

```env
VITE_API_BASE_URL=http://localhost:8080
```

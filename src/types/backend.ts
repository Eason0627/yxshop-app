export type ID = string | number;

export interface Result<T> {
  code: number;
  msg: string;
  data: T;
}

export interface LoginVo {
  token: string;
  userId: ID;
  username: string;
  role: 'Admin' | 'ShopOwner' | 'Customer' | string;
  userType?: string;
}

export interface LoginDto {
  account: string;
  password?: string;
  code?: string;
  scene?: string;
  captchaVerifyParam?: string;
}

export interface RegisterDto {
  username?: string;
  email?: string;
  phone?: string;
  password: string;
  code?: string;
  scene?: string;
  nickname?: string;
}

export interface SendCodeDto {
  account?: string;
  email?: string;
  phone?: string;
  scene?: string;
}

export interface PasswordChangeDto {
  oldPassword: string;
  newPassword: string;
}

export interface PasswordResetDto {
  email: string;
  code: string;
  scene?: string;
  newPassword: string;
}

export interface BindPhoneDto {
  phone: string;
  code: string;
  scene?: string;
}

export interface UserProfileVo {
  userId: ID;
  nickname: string;
  phone?: string;
  memberId?: string;
  memberLevel?: string;
  registeredDays?: number;
  gender?: number;
  birthday?: string;
  bio?: string;
  avatar?: string;
}

export interface UserCenterVo {
  profile: UserProfileVo;
  couponCount: number;
  currentPoints: number;
  favoriteCount: number;
  footprintCount: number;
  pendingPayCount: number;
  pendingShipCount: number;
  pendingReceiveCount: number;
  pendingReviewCount: number;
}

export interface AddressVo {
  addressId: ID;
  receiverName: string;
  phone: string;
  province?: string;
  city?: string;
  district?: string;
  detail?: string;
  fullAddress: string;
  postalCode?: string;
  country?: string;
  longitude?: number;
  latitude?: number;
  defaultAddress: boolean;
}

export interface TargetDto {
  targetType: string;
  targetId: ID;
  targetSnapshot?: string;
}

export interface TargetVo extends TargetDto {
  id: ID;
  createdAt?: string;
  viewAt?: string;
}

export interface AppProductVo {
  id: ID;
  name: string;
  subtitle?: string;
  categoryId?: ID;
  categoryName?: string;
  shopId?: ID;
  brandShopId?: ID;
  brandName?: string;
  price: number;
  originalPrice?: number;
  stock?: number;
  sales?: number;
  rating?: number;
  likes?: number;
  mainImage?: string;
  images?: string;
  tag?: string;
  tagColor?: string;
  tagBg?: string;
  description?: string;
  features?: string;
  specs?: string;
  status?: number;
  auditStatus?: string;
  auditReason?: string;
  commentCount?: number;
  availableStock?: number;
  favorited?: boolean;
  shopName?: string;
  shopLogo?: string;
  promotions?: Record<string, unknown>;
}

export interface PageResult<T> {
  records?: T[];
  list?: T[];
  rows?: T[];
  total?: number;
  pageNum?: number;
  pageSize?: number;
  pages?: number;
  [key: string]: unknown;
}

export interface AppProductQueryDto {
  categoryId?: ID;
  shopId?: ID;
  brandShopId?: ID;
  keyword?: string;
  status?: number;
  auditStatus?: string;
  sortBy?: string;
  pageNum?: number;
  pageSize?: number;
}

export interface RecommendationQueryDto {
  scene?: string;
  channelId?: ID;
  activityId?: ID;
  pageNum?: number;
  pageSize?: number;
}

export interface CategoryVo {
  categoryId: ID;
  categoryName: string;
  parentCategoryId?: ID;
  description?: string;
  imageUrl?: string;
  icon?: string;
  banner?: string;
  level?: number;
  productCount?: number;
  sort?: number;
  status?: number;
  children?: CategoryVo[];
}

export interface ProductCommentVo {
  id: ID;
  productId: ID;
  userId: ID;
  orderId?: ID;
  rating: number;
  content?: string;
  images?: string;
  createdAt?: string;
}

export interface ProductCommentDto {
  productId: ID;
  orderId: ID;
  orderItemId: ID;
  rating: number;
  content?: string;
  images?: string;
}

export interface BannerVo {
  id: ID;
  title: string;
  image: string;
  linkType?: string;
  linkTarget?: string;
  status?: number;
}

export interface ChannelVo {
  id: ID;
  name: string;
  icon?: string;
  iconColor?: string;
  bgColor?: string;
  path?: string;
  sort?: number;
  status?: number;
}

export interface ActivityVo {
  id: ID;
  type?: string;
  title: string;
  subtitle?: string;
  tag?: string;
  tagColor?: string;
  tagBg?: string;
  image?: string;
  discountText?: string;
  hotPercent?: number;
  participants?: number;
  shopId?: ID;
  scopeType?: string;
  productIds?: string;
  productSnapshot?: string;
  status?: number;
  startAt?: string;
  endAt?: string;
}

export interface CouponTemplateVo {
  id: ID;
  name: string;
  label?: string;
  type?: string;
  value?: number;
  minAmount?: number;
  description?: string;
  sourceType?: string;
  shopId?: ID;
  remainingCount?: number;
  status?: number;
}

export interface UserCouponVo {
  id: ID;
  userId?: ID;
  couponTemplateId?: ID;
  name: string;
  label?: string;
  type?: string;
  value?: number;
  minAmount?: number;
  description?: string;
  status?: number | string;
  lockedOrderId?: ID;
  usedOrderId?: ID;
  receivedAt?: string;
  lockedAt?: string;
  usedAt?: string;
  startAt?: string;
  endAt?: string;
}

export interface RankingListVo {
  id: ID;
  name: string;
  categoryName?: string;
  items?: string;
  updateTime?: string;
  status?: number;
}

export interface ShopVo {
  shopId: ID;
  shopName: string;
  displayName?: string;
  ownerUserId?: ID;
  phone?: string;
  location?: string;
  shopDescription?: string;
  shopImage?: string;
  avatar?: string;
  logo?: string;
  banner?: string;
  tags?: string;
  status?: string;
  productCount?: number;
  followers?: number;
  sales?: number;
  rating?: string;
  serviceScore?: string;
  logisticsScore?: string;
  qualityScore?: string;
  discountLabel?: string;
  brandShop?: boolean;
  decoration?: Record<string, unknown>;
  products?: AppProductVo[];
  activities?: ActivityVo[];
  coupons?: CouponTemplateVo[];
}

export interface BrandListVo extends PageResult<ShopVo> {
  records?: ShopVo[];
}

export interface MarketingQueryDto {
  shopId?: ID;
  type?: string;
  keyword?: string;
  status?: number;
  pageNum?: number;
  pageSize?: number;
}

export interface PromotionCalculateDto {
  userId?: ID;
  shopId?: ID;
  couponId?: ID;
  items?: Array<{
    productId: ID;
    quantity: number;
    price: number;
  }>;
}

export interface PromotionCalculateVo {
  goodsAmount: number;
  activityDiscount: number;
  couponDiscount: number;
  totalDiscount: number;
  payAmount: number;
  discounts: unknown[];
  availableCoupons: unknown[];
  selectedCoupon?: unknown;
}

export interface CartItemVo {
  id: ID;
  productId: ID;
  shopId?: ID;
  shopName?: string;
  productName: string;
  price: number;
  originalPrice?: number;
  image?: string;
  specsText?: string;
  quantity: number;
  selected: number;
  stock: number;
  availableStock?: number;
  invalid?: number;
  subtotal?: number;
}

export interface CartShopVo {
  shopId?: ID;
  shopName?: string;
  items: CartItemVo[];
  selectedAmount: number;
  selectedCount: number;
}

export interface CartSummaryVo {
  shops: CartShopVo[];
  totalCount: number;
  selectedCount: number;
  selectedAmount: number;
  discountAmount: number;
  payAmount: number;
  availableCoupons: unknown[];
  promotionDiscounts: unknown[];
}

export interface CartItemDto {
  productId?: ID;
  specsText?: string;
  quantity?: number;
  selected?: number;
}

export interface CartSelectionDto {
  cartItemIds: ID[];
  selected: number;
}

export interface PointsAccountVo {
  userId: ID;
  currentPoints: number;
  totalEarned: number;
  totalSpent: number;
  expireDate?: string;
}

export interface PointsGoodsVo {
  id: ID;
  name: string;
  description?: string;
  image?: string;
  pointsPrice: number;
  stock: number;
  status?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface PointsRecordVo {
  id: ID;
  userId: ID;
  changeType: 'Earn' | 'Spend' | string;
  points: number;
  beforePoints?: number;
  afterPoints?: number;
  bizType?: string;
  bizId?: ID;
  description?: string;
  createdAt?: string;
}

export interface PointsOrderVo {
  id: ID;
  orderNo: string;
  userId: ID;
  goodsId: ID;
  goodsName: string;
  pointsAmount: number;
  quantity: number;
  addressSnapshot?: string;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface PointsExchangeDto {
  goodsId: ID;
  quantity?: number;
  addressSnapshot?: string;
}

export interface CheckinResultVo {
  checked: boolean;
  repeated?: boolean;
  points?: number;
  continuousDays?: number;
  record?: {
    id?: ID;
    userId?: ID;
    checkinDate?: string;
    points?: number;
    continuousDays?: number;
    createdAt?: string;
  };
}

export interface OrderItemVo {
  id: ID;
  productId: ID;
  shopId?: ID;
  productName: string;
  productImage?: string;
  specsText?: string;
  price: number;
  quantity: number;
  refundQuantity?: number;
  itemStatus?: string;
  afterSalesStatus?: string;
  reviewStatus?: string;
  subtotal?: number;
}

export interface OrderVo {
  orderId: ID;
  orderNumber: string;
  customerId?: ID;
  shopId?: ID;
  shopName?: string;
  goodsAmount?: number;
  orderTotal: number;
  orderStatus: string;
  paymentStatus?: string;
  fulfillmentStatus?: string;
  afterSalesStatus?: string;
  addressId?: ID;
  couponId?: ID;
  couponAmount?: number;
  activityDiscount?: number;
  discountAmount?: number;
  addressSnapshot?: string;
  buyerRemark?: string;
  adminRemark?: string;
  shippingCompany?: string;
  trackingNo?: string;
  shippedAt?: string;
  paidAt?: string;
  confirmedAt?: string;
  cancelledAt?: string;
  items: OrderItemVo[];
  createTime?: string;
  updateTime?: string;
}

export interface OrderQueryDto {
  pageNum?: number;
  pageSize?: number;
  orderStatus?: string;
  paymentStatus?: string;
  shopId?: ID;
}

export interface OrderCreateDto {
  cartItemIds?: ID[];
  items?: Array<{
    productId: ID;
    quantity: number;
    specsText?: string;
  }>;
  addressId?: ID;
  couponId?: ID;
  addressSnapshot?: string;
  buyerRemark?: string;
}

export interface PaymentVo {
  id: ID;
  paymentNo: string;
  orderId: ID;
  userId?: ID;
  amount: number;
  payMethod?: string;
  status?: string;
  paidAt?: string;
  createdAt?: string;
}

export interface PaymentCreateDto {
  orderId: ID;
  payMethod: string;
}

export interface NotificationVo {
  id: ID;
  userId?: ID;
  title: string;
  content: string;
  bizType?: string;
  bizId?: ID;
  readStatus?: number;
  createdAt?: string;
  readAt?: string;
}

export interface NotificationSummaryVo {
  unreadCount: number;
  recent: NotificationVo[];
  onlineConnections?: number;
}

export interface SupportTicketDto {
  subject: string;
  content: string;
  priority?: string;
}

export interface SupportMessageDto {
  content: string;
}

export interface SupportTicketVo {
  id: ID;
  ticketNo: string;
  userId: ID;
  subject: string;
  status: string;
  priority?: string;
  lastMessage?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SupportMessageVo {
  id: ID;
  ticketId: ID;
  senderId: ID;
  senderRole: 'Admin' | 'ShopOwner' | 'Customer' | string;
  content: string;
  createdAt?: string;
}

export interface SupportTicketDetailVo {
  ticket: SupportTicketVo;
  messages: SupportMessageVo[];
}

export interface LogisticsTraceVo {
  id: ID;
  status?: string;
  content: string;
  location?: string;
  traceTime?: string;
}

export interface FulfillmentVo {
  id: ID;
  orderId: ID;
  shopId?: ID;
  carrierName?: string;
  trackingNo?: string;
  status?: string;
  shippedAt?: string;
  receivedAt?: string;
  traces: LogisticsTraceVo[];
}

export interface ContentPostVo {
  id: ID;
  userId: ID;
  authorName?: string;
  authorAvatar?: string;
  title: string;
  content?: string;
  coverImage?: string;
  images?: string;
  videoUrl?: string;
  tags?: string;
  music?: string;
  topicId?: ID;
  topicTitle?: string;
  productId?: ID;
  productName?: string;
  productPrice?: number;
  productImage?: string;
  type?: string;
  auditStatus?: string;
  status?: number;
  likeCount?: number;
  commentCount?: number;
  shareCount?: number;
  viewCount?: number;
  liked?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ContentPostDto {
  title: string;
  content?: string;
  coverImage?: string;
  images?: string;
  videoUrl?: string;
  tags?: string;
  music?: string;
  topicId?: ID;
  productId?: ID;
  productName?: string;
  productPrice?: number;
  productImage?: string;
  type?: string;
}

export interface ContentReviewDto {
  postId: ID;
  auditStatus: 'Approved' | 'Rejected' | 'Pending' | string;
  status?: number;
}

export interface ContentCommentVo {
  id: ID;
  postId: ID;
  userId: ID;
  authorName?: string;
  authorAvatar?: string;
  parentId?: ID;
  content: string;
  likeCount?: number;
  status?: number;
  createdAt?: string;
}

export interface ContentCommentDto {
  postId?: ID;
  parentId?: ID;
  content: string;
}

export interface TopicVo {
  id: ID;
  title: string;
  authorId?: ID;
  authorName?: string;
  authorAvatar?: string;
  coverImage?: string;
  likes?: number;
  views?: number;
  contentBlocks?: string;
  status?: number;
  publishedAt?: string;
}

export interface TopicDto {
  title: string;
  coverImage?: string;
  contentBlocks?: string;
  status?: number;
}

// ── After-Sales ───────────────────────────────────────────────────────────────

/** 售后类型：仅退款 / 退货退款 / 换货 */
export type AfterSalesType = 'RefundOnly' | 'ReturnRefund' | 'Exchange';

export interface AfterSalesApplyDto {
  orderId: ID;
  orderItemId: ID;
  type: AfterSalesType;
  quantity: number;
  reason: string;
  description?: string;
  images?: string;
}

export interface AfterSalesVo {
  id: ID;
  orderId: ID;
  orderItemId?: ID;
  userId?: ID;
  shopId?: ID;
  productId?: ID;
  type: AfterSalesType;
  quantity?: number;
  amount?: number;
  reason?: string;
  description?: string;
  images?: string;
  returnCarrierName?: string;
  returnTrackingNo?: string;
  status: string;   // Pending | Approved | Rejected | Completed | Cancelled
  reviewRemark?: string;
  createdAt?: string;
  updatedAt?: string;
}


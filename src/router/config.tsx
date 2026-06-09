import { lazy } from 'react';
import { RouteObject } from 'react-router-dom';
import NotFound from '../pages/NotFound';

// Lazy-load page components
const HomePage = lazy(() => import('../pages/home/page'));
const CategoryPage = lazy(() => import('../pages/home/category/page'));
const CartPage = lazy(() => import('../pages/cart/page'));
const ProfilePage = lazy(() => import('../pages/profile/page'));
const DetailPage = lazy(() => import('../pages/home/detail/page'));
const DiscoverPage = lazy(() => import('../pages/discover/page'));
const ActivityPage = lazy(() => import('../pages/discover/activity/detail/page'));
const ActivityListPage = lazy(() => import('../pages/discover/activity/page'));
const ReviewsPage = lazy(() => import('../pages/home/detail/reviews/page'));
const ShopPage = lazy(() => import('../pages/home/shop/page'));
const ServicePage = lazy(() => import('../pages/messages/service/page'));
const OrderConfirmPage = lazy(() => import('../pages/cart/order/confirm/page'));
const OrderPayPage = lazy(() => import('../pages/cart/order/pay/page'));
const OrderSuccessPage = lazy(() => import('../pages/cart/order/success/page'));
const OrdersPage = lazy(() => import('../pages/profile/orders/page'));
const OrderReviewPage = lazy(() => import('../pages/profile/orders/review'));
const AddAddressPage = lazy(() => import('../pages/profile/address/add/page'));
const EditAddressPage = lazy(() => import('../pages/profile/address/edit/page'));
const AddressListPage = lazy(() => import('../pages/profile/address/page'));
const SettingsPage = lazy(() => import('../pages/profile/settings/page'));
const SecurityPage = lazy(() => import('../pages/profile/settings/security/page'));
const ChangePasswordPage = lazy(() => import('../pages/profile/settings/security/password/page'));
const BindPhonePage = lazy(() => import('../pages/profile/settings/security/phone/page'));
const SearchPage = lazy(() => import('../pages/home/search/page'));
const MessagesPage = lazy(() => import('../pages/messages/page'));
const MessageDetailPage = lazy(() => import('../pages/messages/detail/page'));
const TopicPage = lazy(() => import('../pages/discover/topic/page'));
const BrandPage = lazy(() => import('../pages/discover/brand/detail/page'));
const BrandListPage = lazy(() => import('../pages/discover/brand/page'));
const RankPage = lazy(() => import('../pages/discover/rank/page'));
const ProfileInfoPage = lazy(() => import('../pages/profile/info/page'));
const PointsMallPage = lazy(() => import('../pages/profile/points-mall/page'));
const CouponsPage = lazy(() => import('../pages/profile/coupons/page'));
const FavoritesPage = lazy(() => import('../pages/profile/favorites/page'));
const FootprintPage = lazy(() => import('../pages/profile/footprint/page'));
const PointsDetailPage = lazy(() => import('../pages/profile/points-mall/detail/page'));
const CheckinPage = lazy(() => import('../pages/profile/checkin/page'));
const OrderDetailPage = lazy(() => import('../pages/profile/orders/detail/page'));
const LogisticsPage = lazy(() => import('../pages/profile/orders/detail/logistics/page'));
const CouponCenterPage = lazy(() => import('../pages/profile/coupons/center/page'));
const PostCreatePage = lazy(() => import('../pages/discover/post/page'));
const FeedbackPage = lazy(() => import('../pages/profile/feedback/page'));
const AfterSalesApplyPage = lazy(() => import('../pages/profile/orders/after-sales/apply/page'));

const routes: RouteObject[] = [
  { path: '/', element: <HomePage /> },
  { path: '/discover', element: <DiscoverPage /> },
  { path: '/cart', element: <CartPage /> },
  { path: '/profile', element: <ProfilePage /> },
  { path: '/profile/info', element: <ProfileInfoPage /> },
  { path: '/points-mall', element: <PointsMallPage /> },
  { path: '/points-mall/detail', element: <PointsDetailPage /> },
  { path: '/checkin', element: <CheckinPage /> },
  { path: '/coupons', element: <CouponsPage /> },
  { path: '/favorites', element: <FavoritesPage /> },
  { path: '/footprint', element: <FootprintPage /> },
  { path: '/search', element: <SearchPage /> },
  { path: '/messages', element: <MessagesPage /> },
  { path: '/messages/:id', element: <MessageDetailPage /> },
  { path: '/category', element: <CategoryPage /> },
  { path: '/detail/:id', element: <DetailPage /> },
  { path: '/shop/:id', element: <ShopPage /> },
  { path: '/activity', element: <ActivityListPage /> },
  { path: '/activity/:id', element: <ActivityPage /> },
  { path: '/service', element: <ServicePage /> },
  { path: '/reviews/:id', element: <ReviewsPage /> },
  { path: '/order/confirm', element: <OrderConfirmPage /> },
  { path: '/order/pay', element: <OrderPayPage /> },
  { path: '/order/success', element: <OrderSuccessPage /> },
  { path: '/orders', element: <OrdersPage /> },
  { path: '/orders/:id/review', element: <OrderReviewPage /> },
  { path: '/orders/:id', element: <OrderDetailPage /> },
  { path: '/logistics/:orderId', element: <LogisticsPage /> },
  { path: '/address', element: <AddressListPage /> },
  { path: '/address/add', element: <AddAddressPage /> },
  { path: '/address/edit/:id', element: <EditAddressPage /> },
  { path: '/settings', element: <SettingsPage /> },
  { path: '/settings/security', element: <SecurityPage /> },
  { path: '/settings/security/password', element: <ChangePasswordPage /> },
  { path: '/settings/security/phone', element: <BindPhonePage /> },
  { path: '/topic/:id', element: <TopicPage /> },
  { path: '/brand', element: <BrandListPage /> },
  { path: '/brand/:id', element: <BrandPage /> },
  { path: '/rank', element: <RankPage /> },
  { path: '/coupon-center', element: <CouponCenterPage /> },
  { path: '/post', element: <PostCreatePage /> },
  { path: '/feedback', element: <FeedbackPage /> },
  { path: '/after-sales/apply', element: <AfterSalesApplyPage /> },
  { path: '*', element: <NotFound /> },
];

export default routes;

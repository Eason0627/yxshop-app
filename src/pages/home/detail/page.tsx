import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { productApi, userApi } from '../../../api';
import { getToken } from '../../../api/client';
import type { AppProductVo, ProductCommentVo } from '../../../types/backend';
import { useCart } from '../../../contexts/CartContext';
import { useFavorites } from '../../../contexts/FavoritesContext';
import ImageSwiper from '../../../components/base/ImageSwiper';
import PriceTag from '../../../components/base/PriceTag';
import ProductBadge from '../../../components/base/ProductBadge';
import ProductInfo from './components/ProductInfo';
import ReviewList from './components/ReviewList';
import DetailImages from './components/DetailImages';
import DetailContent from './components/DetailContent';
import RecommendProducts from './components/RecommendProducts';
import SpecDrawer from './components/SpecDrawer';
import DetailBottomBar from './components/DetailBottomBar';
import { pageRecords, parseTextList, productImages, productMainImage } from '../../../utils/backendMappers';

export default function DetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();

  const [product, setProduct] = useState<AppProductVo | null>(null);
  const [comments, setComments] = useState<ProductCommentVo[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSpecDrawer, setShowSpecDrawer] = useState(false);
  const [selectedSpec, setSelectedSpec] = useState('默认款');
  const [quantity, setQuantity] = useState(1);
  const [actionType, setActionType] = useState<'cart' | 'buy'>('cart');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    if (!id) return;
    let mounted = true;
    const loadDetail = async () => {
      setLoading(true);
      try {
        const [detail, commentPage] = await Promise.all([
          productApi.detail(id),
          productApi.comments(id, 1, 3),
        ]);
        if (!mounted) return;
        setProduct(detail);
        setComments(pageRecords(commentPage));
        const specs = parseTextList(detail.specs);
        setSelectedSpec(specs[0] || '默认款');
        if (getToken()) {
          userApi.addFootprint({
            targetType: 'Product',
            targetId: detail.id,
            targetSnapshot: JSON.stringify(detail),
          }).catch(() => undefined);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadDetail();
    return () => {
      mounted = false;
    };
  }, [id]);

  const images = useMemo(() => product ? productImages(product) : [], [product]);
  const specOptions = useMemo(() => {
    if (!product) return ['默认款'];
    const parsed = parseTextList(product.specs);
    return parsed.length > 0 ? parsed : ['默认款'];
  }, [product]);
  const favorited = product ? isFavorite(product.id) : false;

  const showToastMessage = (message: string) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  const handleAddToCart = () => {
    setActionType('cart');
    setShowSpecDrawer(true);
  };

  const handleBuyNow = () => {
    setActionType('buy');
    setShowSpecDrawer(true);
  };

  const handleConfirm = async () => {
    if (!product) return;

    if (actionType === 'cart') {
      await addToCart({
        productId: product.id,
        specsText: selectedSpec,
        quantity,
        selected: 1,
      });
      setShowSpecDrawer(false);
      showToastMessage('已加入购物车');
    } else {
      setShowSpecDrawer(false);
      navigate('/order/confirm', {
        state: {
          items: [{
            productId: product.id,
            name: product.name,
            price: product.price,
            originalPrice: product.originalPrice || product.price,
            image: productMainImage(product),
            specs: selectedSpec,
            quantity,
          }],
          from: 'buy',
        },
      });
    }
    setSelectedSpec(specOptions[0] || '默认款');
    setQuantity(1);
  };

  const handleReviewClick = () => {
    if (product) navigate('/reviews/' + product.id);
  };

  const handleFavoriteToggle = () => {
    if (!product) return;
    toggleFavorite({
      id: product.id,
      name: product.name,
      price: product.price,
      originalPrice: product.originalPrice,
      mainImage: productMainImage(product),
      sales: product.sales,
      rating: product.rating,
    });
    showToastMessage(favorited ? '已取消收藏' : '已加入收藏');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#F5F5F5]">
        <div className="flex items-center gap-2 text-sm text-[#999]">
          <i className="ri-loader-4-line animate-spin text-primary" />
          <span>加载商品中...</span>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-[#999]">商品不存在</p>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-[#F5F5F5] flex flex-col">
      <div
        className="fixed top-0 left-0 right-0 bg-white z-50 flex items-center justify-between px-4 h-12 border-b border-[#F0F0F0]"
        style={{ paddingTop: 'env(safe-area-inset-top)' }}
      >
        <button onClick={() => navigate(-1)} className="w-8 h-8 flex items-center justify-center active:opacity-70">
          <i className="ri-arrow-left-line text-xl text-[#333]"></i>
        </button>
        <div className="flex items-center gap-4">
          <button
            onClick={handleFavoriteToggle}
            className="w-8 h-8 flex items-center justify-center active:scale-95 transition-transform"
          >
            <i
              className={`${favorited ? 'ri-heart-fill' : 'ri-heart-line'} text-lg`}
              style={{ color: favorited ? '#FF6B00' : '#333' }}
            ></i>
          </button>
          <button className="w-8 h-8 flex items-center justify-center active:opacity-70">
            <i className="ri-share-line text-lg text-[#333]"></i>
          </button>
          <button className="w-8 h-8 flex items-center justify-center active:opacity-70">
            <i className="ri-more-line text-lg text-[#333]"></i>
          </button>
        </div>
      </div>

      <div
        className="flex-1 overflow-y-auto scrollbar-hide"
        style={{
          paddingTop: 'calc(48px + env(safe-area-inset-top))',
          paddingBottom: 'calc(64px + env(safe-area-inset-bottom))',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        <div>
          <ImageSwiper images={images.length > 0 ? images : [productMainImage(product)]} alt={product.name} />
        </div>

        <div className="bg-white px-4 py-3 mb-2">
          <div className="flex items-end gap-2 mb-2">
            <PriceTag price={product.price} originalPrice={product.originalPrice} size="large" />
            {product.tag && (
              <ProductBadge text={product.tag} color={product.tagColor} bgColor={product.tagBg} className="mb-0.5" />
            )}
          </div>
          <h1 className="text-base text-[#333] leading-[1.5] mb-2">{product.name}</h1>
          <div className="flex items-center gap-3 text-[11px] text-[#999]">
            <span>已售{product.sales ?? 0}+</span>
            <span>评分{product.rating ?? 5}</span>
            {product.availableStock !== undefined && <span>库存{product.availableStock}</span>}
          </div>
        </div>

        <ProductInfo product={product} />

        {product.shopName && (
          <div className="bg-white px-4 py-3 mb-2">
            <div className="flex items-center justify-between">
              <div
                className="flex items-center gap-2 flex-1 cursor-pointer active:opacity-70"
                onClick={() => navigate('/shop/' + (product.shopId || 'shop_default'))}
              >
                {product.shopLogo && (
                  <img src={product.shopLogo} alt={product.shopName} className="w-10 h-10 rounded-full object-cover" />
                )}
                <div>
                  <p className="text-sm text-[#333] font-medium">{product.shopName}</p>
                  <p className="text-[10px] text-[#999]">进店逛逛 &gt;</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => navigate('/shop/' + product.shopId)}
                  className="px-3 py-1 border border-[#FF6B00] text-[#FF6B00] text-xs rounded-full active:opacity-70"
                >
                  进店
                </button>
                <button onClick={() => navigate('/service')} className="px-4 py-1.5 text-xs text-[#666] border border-[#E0E0E0] rounded-full active:opacity-70">
                  客服
                </button>
              </div>
            </div>
          </div>
        )}

        <div onClick={handleReviewClick}>
          <ReviewList
            reviews={comments}
            totalCount={product.commentCount ?? comments.length}
            avgRating={Number(product.rating || 5)}
          />
        </div>

        <DetailContent description={product.description} />

        <DetailImages images={images} />

        <RecommendProducts currentId={product.id} />
      </div>

      <DetailBottomBar
        shopId={String(product.shopId || 'shop_default')}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
      />

      <SpecDrawer
        visible={showSpecDrawer}
        productImage={productMainImage(product)}
        productName={product.name}
        price={product.price}
        originalPrice={product.originalPrice || product.price}
        selectedSpec={selectedSpec}
        quantity={quantity}
        specs={specOptions}
        actionType={actionType}
        onClose={() => setShowSpecDrawer(false)}
        onSpecChange={setSelectedSpec}
        onQuantityChange={setQuantity}
        onConfirm={handleConfirm}
      />

      {showToast && (
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black/70 text-white text-sm px-6 py-3 rounded-xl z-[100]">
          {toastMessage}
        </div>
      )}
    </div>
  );
}

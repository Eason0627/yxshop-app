import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { productApi } from '../../../../api';
import StarRating from '../../../../components/base/StarRating';
import SubPageNavbar from '../../../../components/feature/SubPageNavbar';
import type { AppProductVo, ProductCommentVo } from '../../../../types/backend';
import { pageRecords, parseJsonArray } from '../../../../utils/backendMappers';

type FilterType = 'all' | 'withImage' | 'highRating';

export default function ReviewsPage() {
  const { id } = useParams<{ id: string }>();
  const [likedReviews, setLikedReviews] = useState<Set<string>>(new Set());
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [product, setProduct] = useState<AppProductVo | null>(null);
  const [reviews, setReviews] = useState<ProductCommentVo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }
    let mounted = true;
    Promise.all([
      productApi.detail(id),
      productApi.comments(id, 1, 100),
    ]).then(([detail, commentPage]) => {
      if (!mounted) return;
      setProduct(detail);
      setReviews(pageRecords(commentPage));
    }).catch(() => {
      if (!mounted) return;
      setProduct(null);
      setReviews([]);
    }).finally(() => {
      if (mounted) setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, [id]);

  const handleLike = (reviewId: string) => {
    setLikedReviews(prev => {
      const next = new Set(prev);
      if (next.has(reviewId)) next.delete(reviewId);
      else next.add(reviewId);
      return next;
    });
  };

  const filteredReviews = useMemo(() => {
    return reviews.filter(review => {
      const images = parseJsonArray(review.images);
      if (filterType === 'withImage') return images.length > 0;
      if (filterType === 'highRating') return review.rating >= 5;
      return true;
    });
  }, [filterType, reviews]);

  const avgRating = Number(product?.rating || 0);
  const goodRate = reviews.length > 0
    ? Math.round((reviews.filter((review) => review.rating >= 4).length / reviews.length) * 100)
    : 0;
  const withImageCount = reviews.filter((review) => parseJsonArray(review.images).length > 0).length;
  const highRatingCount = reviews.filter((review) => review.rating >= 5).length;

  return (
    <div className="min-h-screen bg-[#F5F5F5]">
      <SubPageNavbar title="用户评价" />

      <div style={{ paddingTop: '52px' }}>
        <div className="bg-white px-4 py-4 mb-2">
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-3xl font-bold text-[#FF4D4F]">{avgRating.toFixed(1)}</span>
                <span className="text-sm text-[#999]">/ 5.0</span>
              </div>
              <StarRating rating={avgRating || 5} size="medium" />
            </div>
            <div className="text-right">
              <p className="text-sm text-[#333] font-medium mb-1">{goodRate}%好评</p>
              <p className="text-xs text-[#999]">共{product?.commentCount ?? reviews.length}条评价</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1.5 text-xs rounded-full transition-colors ${
                filterType === 'all' ? 'bg-[#165DFF] text-white' : 'bg-[#F5F5F5] text-[#666]'
              }`}
            >
              全部({reviews.length})
            </button>
            <button
              onClick={() => setFilterType('withImage')}
              className={`px-3 py-1.5 text-xs rounded-full transition-colors ${
                filterType === 'withImage' ? 'bg-[#165DFF] text-white' : 'bg-[#F5F5F5] text-[#666]'
              }`}
            >
              有图({withImageCount})
            </button>
            <button
              onClick={() => setFilterType('highRating')}
              className={`px-3 py-1.5 text-xs rounded-full transition-colors ${
                filterType === 'highRating' ? 'bg-[#165DFF] text-white' : 'bg-[#F5F5F5] text-[#666]'
              }`}
            >
              好评({highRatingCount})
            </button>
          </div>
        </div>

        <div className="bg-white px-4 py-2">
          {loading ? (
            <div className="py-16 text-center text-sm text-[#999]">
              <i className="ri-loader-4-line animate-spin mr-2 text-[#165DFF]" />
              加载评价中...
            </div>
          ) : filteredReviews.length === 0 ? (
            <div className="py-16 text-center text-sm text-[#999]">暂无评价</div>
          ) : (
            filteredReviews.map((review) => {
              const reviewId = String(review.id);
              const isLiked = likedReviews.has(reviewId);
              const images = parseJsonArray(review.images);
              return (
                <div key={reviewId} className="py-4 border-b border-[#F5F5F5] last:border-b-0">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-[#FFF3E8] flex items-center justify-center">
                        <i className="ri-user-smile-line text-[#FF6B00] text-sm" />
                      </div>
                      <span className="text-sm text-[#333] font-medium">用户{String(review.userId).slice(-4)}</span>
                    </div>
                    <span className="text-[10px] text-[#CCC]">{review.createdAt?.slice(0, 10) || ''}</span>
                  </div>
                  <div className="flex items-center gap-1 mb-2">
                    <StarRating rating={review.rating} size="medium" />
                  </div>
                  <p className="text-[13px] text-[#666] leading-[1.7] mb-2">{review.content || '用户暂未填写评价内容'}</p>
                  {images.length > 0 && (
                    <div className="flex gap-2 mb-2 flex-wrap">
                      {images.map((img, idx) => (
                        <div key={idx} className="w-20 h-20 rounded-lg overflow-hidden bg-[#F5F5F5] active:opacity-80">
                          <img src={img} alt="" className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="flex justify-end">
                    <button onClick={() => handleLike(reviewId)} className="flex items-center gap-1 active:opacity-70">
                      <div className="w-4 h-4 flex items-center justify-center">
                        <i className={`${isLiked ? 'ri-thumb-up-fill text-[#165DFF]' : 'ri-thumb-up-line text-[#CCC]'} text-sm`}></i>
                      </div>
                      <span className={`text-[11px] ${isLiked ? 'text-[#165DFF]' : 'text-[#CCC]'}`}>
                        {isLiked ? 1 : 0}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

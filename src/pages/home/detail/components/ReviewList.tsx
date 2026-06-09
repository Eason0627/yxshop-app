import { useState } from 'react';
import StarRating from '../../../../components/base/StarRating';
import type { ID, ProductCommentVo } from '../../../../types/backend';
import { parseJsonArray } from '../../../../utils/backendMappers';

interface ReviewListProps {
  reviews: ProductCommentVo[];
  totalCount: number;
  avgRating: number;
}

export default function ReviewList({ reviews, totalCount, avgRating }: ReviewListProps) {
  const [expandedImages, setExpandedImages] = useState<string | null>(null);
  const [likedReviews, setLikedReviews] = useState<Set<string>>(new Set());

  const handleLike = (id: ID) => {
    const key = String(id);
    setLikedReviews(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const goodRate = Math.round((avgRating / 5) * 100);

  return (
    <div className="bg-white mt-2 px-4 py-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-[#333]">用户评价</h3>
          <span className="text-[11px] text-[#999]">({totalCount})</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-[11px] text-[#FF4D4F] font-medium">{goodRate}%好评</span>
          <i className="ri-arrow-right-s-line text-[#999] text-sm"></i>
        </div>
      </div>

      {reviews.length === 0 ? (
        <div className="py-4 text-center text-xs text-[#999]">暂无评价</div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => {
            const key = String(review.id);
            const isLiked = likedReviews.has(key);
            const images = parseJsonArray(review.images);
            return (
              <div key={key} className="pb-4 border-b border-[#F5F5F5] last:border-b-0 last:pb-0">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-[#FFF3E8] flex items-center justify-center">
                      <i className="ri-user-smile-line text-primary text-sm" />
                    </div>
                    <span className="text-xs text-[#333] font-medium">
                      用户{String(review.userId).slice(-4)}
                    </span>
                  </div>
                  <span className="text-[10px] text-[#CCC]">{review.createdAt?.slice(0, 10) || ''}</span>
                </div>

                <div className="flex items-center gap-1 mb-1.5">
                  <StarRating rating={review.rating} />
                </div>

                <p className="text-[13px] text-[#666] leading-[1.7] mb-2">
                  {review.content || '用户暂未填写评价内容'}
                </p>

                {images.length > 0 && (
                  <div className="flex gap-2 mb-2">
                    {images.map((img, idx) => (
                      <div
                        key={idx}
                        onClick={() => setExpandedImages(expandedImages === `${key}-${idx}` ? null : `${key}-${idx}`)}
                        className="w-16 h-16 rounded-lg overflow-hidden bg-[#F5F5F5] active:opacity-80"
                      >
                        <img src={img} alt="" className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    onClick={() => handleLike(review.id)}
                    className="flex items-center gap-1 active:opacity-70"
                  >
                    <div className="w-4 h-4 flex items-center justify-center">
                      <i className={`${isLiked ? 'ri-thumb-up-fill text-primary' : 'ri-thumb-up-line text-[#CCC]'} text-sm`}></i>
                    </div>
                    <span className={`text-[10px] ${isLiked ? 'text-primary' : 'text-[#CCC]'}`}>
                      {isLiked ? 1 : 0}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {totalCount > reviews.length && (
        <button className="w-full mt-3 py-2.5 text-center text-xs text-[#165DFF] active:bg-[#F5F5F5] rounded-lg transition-colors">
          查看全部 {totalCount} 条评价
        </button>
      )}
    </div>
  );
}

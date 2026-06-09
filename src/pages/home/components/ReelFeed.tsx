import { useState, useRef, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { contentApi } from '../../../api';
import type { ContentCommentVo, ContentPostVo, ID } from '../../../types/backend';
import { pageRecords, parseTextList } from '../../../utils/backendMappers';

interface ReelVideo {
  id: string;
  cover: string;
  title: string;
  desc: string;
  author: string;
  authorAvatar: string;
  likes: number;
  comments: number;
  shares: number;
  tags: string[];
  liked?: boolean;
  productId?: ID;
  productName?: string;
  productPrice?: number;
  productImage?: string;
  music: string;
}

function toReelVideo(post: ContentPostVo): ReelVideo {
  return {
    id: String(post.id),
    cover: post.coverImage || '',
    title: post.title,
    desc: post.content || '',
    author: post.authorName || '平台用户',
    authorAvatar: post.authorAvatar || '',
    likes: post.likeCount || 0,
    comments: post.commentCount || 0,
    shares: post.shareCount || 0,
    tags: parseTextList(post.tags),
    liked: Boolean(post.liked),
    productId: post.productId,
    productName: post.productName,
    productPrice: post.productPrice,
    productImage: post.productImage,
    music: post.music || '',
  };
}

function formatCount(n: number): string {
  if (n >= 10000) return `${(n / 10000).toFixed(1)}万`;
  return String(n);
}

interface Comment {
  id: string;
  avatar: string;
  name: string;
  content: string;
  likes: number;
  time: string;
  liked: boolean;
}

// ─── 评论面板 ────────────────────────────────────────────────
interface CommentSheetProps {
  postId: string;
  totalCount: number;
  onClose: () => void;
}

function toComment(comment: ContentCommentVo): Comment {
  return {
    id: String(comment.id),
    avatar: comment.authorAvatar || '',
    name: comment.authorName || '用户',
    content: comment.content,
    likes: comment.likeCount || 0,
    time: comment.createdAt || '',
    liked: false,
  };
}

function CommentSheet({ postId, totalCount, onClose }: CommentSheetProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [inputVal, setInputVal] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let mounted = true;
    contentApi.comments(postId, 1, 50).then((page) => {
      if (mounted) setComments(pageRecords(page).map(toComment));
    }).catch(() => undefined);
    return () => {
      mounted = false;
    };
  }, [postId]);

  const handleLike = (id: string) => {
    setComments(prev =>
      prev.map(c =>
        c.id === id ? { ...c, liked: !c.liked, likes: c.liked ? c.likes - 1 : c.likes + 1 } : c
      )
    );
  };

  const handleSend = async () => {
    const text = inputVal.trim();
    if (!text) return;
    try {
      const newComment = await contentApi.addComment(postId, { content: text });
      setComments(prev => [toComment(newComment), ...prev]);
      setInputVal('');
    } catch {
      // 未登录或接口失败时保持输入内容，交给全局 401 处理或用户重试。
    }
  };

  return (
    <>
      <div className="absolute inset-0 bg-black/50 z-20" onClick={onClose} />
      <div
        className="absolute left-0 right-0 z-30 bg-white rounded-t-2xl flex flex-col"
        style={{
          bottom: 0,
          maxHeight: '72%',
          animation: 'sheetUp 0.28s cubic-bezier(0.34,1.56,0.64,1)',
        }}
      >
        <div className="flex-shrink-0 flex flex-col items-center pt-2 pb-3 border-b border-[#F0F0F0]">
          <div className="w-9 h-1 rounded-full bg-[#E0E0E0] mb-3" />
          <div className="flex items-center justify-between w-full px-4">
            <span className="text-[#333] font-semibold text-sm">{totalCount.toLocaleString()} 条评论</span>
            <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-full bg-[#F5F5F5] active:opacity-70">
              <i className="ri-close-line text-[#999] text-base" />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-2">
          {comments.map(c => (
            <div key={c.id} className="flex gap-3 py-3 border-b border-[#F8F8F8] last:border-0">
              {c.avatar ? (
                <img src={c.avatar} alt={c.name} className="w-9 h-9 rounded-full object-cover flex-shrink-0" />
              ) : (
                <div className="w-9 h-9 rounded-full bg-[#FFE8D6] flex-shrink-0 flex items-center justify-center">
                  <i className="ri-user-line text-[#FF6B00] text-base" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[#FF6B00] text-xs font-medium">{c.name}</span>
                  <span className="text-[#BBBBBB] text-[10px]">{c.time}</span>
                </div>
                <p className="text-[#333] text-sm leading-relaxed mb-1">{c.content}</p>
                <button onClick={() => handleLike(c.id)} className="flex items-center gap-1 active:scale-90 transition-transform">
                  <i className={`${c.liked ? 'ri-heart-3-fill text-[#FF4D4F]' : 'ri-heart-3-line text-[#BBBBBB]'} text-sm`} />
                  <span className="text-[#BBBBBB] text-[11px]">{c.likes > 0 ? c.likes : ''}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
        <div className="flex-shrink-0 flex items-center gap-2 px-4 py-3 border-t border-[#F0F0F0] bg-white">
          <div className="flex-1 flex items-center rounded-full px-4 h-9" style={{ background: '#F5F5F5' }}>
            <input
              ref={inputRef}
              value={inputVal}
              onChange={e => setInputVal(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              placeholder="说点什么..."
              className="flex-1 bg-transparent text-sm text-[#333] outline-none placeholder-[#BBBBBB]"
              style={{ border: 'none' }}
            />
          </div>
          <button
            onClick={handleSend}
            className="w-9 h-9 flex items-center justify-center rounded-full active:opacity-70 transition-opacity flex-shrink-0"
            style={{ background: inputVal.trim() ? '#FF6B00' : '#E8E8E8' }}
          >
            <i className="ri-send-plane-fill text-white text-base" />
          </button>
        </div>
      </div>
    </>
  );
}

// ─── 商品购买面板 ────────────────────────────────────────────
interface ProductSheetProps {
  reel: ReelVideo;
  onClose: () => void;
}

function ProductSheet({ reel, onClose }: ProductSheetProps) {
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);
  const [selectedSpec, setSelectedSpec] = useState(0);
  const specs = ['标准版', '升级版', '旗舰版'];

  const handleBuy = () => {
    onClose();
    if (reel.productId) navigate(`/detail/${reel.productId}`);
  };

  return (
    <>
      <div className="absolute inset-0 bg-black/40 z-20" onClick={onClose} style={{ backdropFilter: 'blur(2px)' }} />
      <div
        className="absolute left-0 right-0 z-30 bg-white rounded-t-2xl overflow-hidden"
        style={{
          bottom: 0,
          animation: 'sheetUp 0.28s cubic-bezier(0.34,1.56,0.64,1)',
        }}
      >
        <div className="flex items-start gap-3 p-4 pb-3">
          <img src={reel.productImage} alt={reel.productName} className="w-20 h-20 rounded-xl object-cover flex-shrink-0 border border-[#F0F0F0]" />
          <div className="flex-1 min-w-0 pt-1">
            <p className="text-[#FF4D4F] font-bold text-xl leading-none mb-1">
              ¥<span className="text-2xl">{reel.productPrice}</span>
            </p>
            <p className="text-[#333] text-sm font-medium line-clamp-2 leading-snug mb-1">{reel.productName}</p>
            <p className="text-[#999] text-xs">库存充足</p>
          </div>
          <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-full bg-[#F5F5F5] flex-shrink-0 active:opacity-70">
            <i className="ri-close-line text-[#999] text-base" />
          </button>
        </div>
        <div className="h-px bg-[#F5F5F5] mx-4" />
        <div className="px-4 py-3">
          <p className="text-xs text-[#999] mb-2">选择规格</p>
          <div className="flex gap-2 flex-wrap">
            {specs.map((spec, i) => (
              <button
                key={spec}
                onClick={() => setSelectedSpec(i)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium border transition-all active:scale-95"
                style={{
                  borderColor: selectedSpec === i ? '#FF6B00' : '#E8E8E8',
                  background: selectedSpec === i ? 'rgba(255,107,0,0.06)' : '#FAFAFA',
                  color: selectedSpec === i ? '#FF6B00' : '#555',
                }}
              >
                {spec}
              </button>
            ))}
          </div>
        </div>
        <div className="px-4 pb-3 flex items-center justify-between">
          <p className="text-xs text-[#999]">购买数量</p>
          <div className="flex items-center gap-3">
            <button onClick={() => setQty(q => Math.max(1, q - 1))} className="w-7 h-7 flex items-center justify-center rounded-full border border-[#E8E8E8] active:bg-[#F5F5F5]">
              <i className="ri-subtract-line text-sm text-[#555]" />
            </button>
            <span className="text-sm font-semibold text-[#333] w-5 text-center">{qty}</span>
            <button onClick={() => setQty(q => q + 1)} className="w-7 h-7 flex items-center justify-center rounded-full active:opacity-80" style={{ background: '#FF6B00' }}>
              <i className="ri-add-line text-sm text-white" />
            </button>
          </div>
        </div>
        <div className="px-4 pb-5 flex gap-3">
          <button onClick={handleBuy} className="flex-1 h-11 rounded-full border border-[#FF6B00] text-[#FF6B00] text-sm font-semibold active:opacity-80">查看详情</button>
          <button onClick={handleBuy} className="flex-1 h-11 rounded-full text-white text-sm font-semibold active:opacity-80" style={{ background: 'linear-gradient(135deg, #FF8C2A, #FF4D4F)' }}>立即购买</button>
        </div>
      </div>
    </>
  );
}

// ─── 双击点赞动画爱心 ────────────────────────────────────────
interface LikeAnimationProps {
  x: number;
  y: number;
  id: string;
  onComplete: (id: string) => void;
}

function LikeAnimation({ x, y, id, onComplete }: LikeAnimationProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete(id);
    }, 800);
    return () => clearTimeout(timer);
  }, [id, onComplete]);

  return (
    <div
      className="absolute pointer-events-none z-40"
      style={{
        left: `${x}px`,
        top: `${y}px`,
        transform: 'translate(-50%, -50%)',
        animation: 'likeHeartAnim 0.8s cubic-bezier(0.34,1.56,0.64,1) forwards',
      }}
    >
      <i className="ri-heart-3-fill text-[#FF4D4F] drop-shadow-lg" style={{ fontSize: '80px' }} />
    </div>
  );
}

// ─── 单个视频项 ──────────────────────────────────────────────
function ReelItem({
  reel,
  isActive,
  pageActive,
}: {
  reel: ReelVideo;
  isActive: boolean;
  pageActive: boolean;
}) {
  const [liked, setLiked] = useState(Boolean(reel.liked));
  const [likeCount, setLikeCount] = useState(reel.likes);
  const [followed, setFollowed] = useState(false);
  const [showProduct, setShowProduct] = useState(false);
  const [showComment, setShowComment] = useState(false);
  const [likeAnimations, setLikeAnimations] = useState<Array<{ id: string; x: number; y: number }>>([]);
  
  const lastTapRef = useRef(0);
  const tapTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!isActive || !pageActive) {
      setShowProduct(false);
      setShowComment(false);
    }
  }, [isActive, pageActive]);

  useEffect(() => {
    setLiked(Boolean(reel.liked));
    setLikeCount(reel.likes);
  }, [reel.id, reel.liked, reel.likes]);

  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const optimisticLiked = !liked;
    setLiked(optimisticLiked);
    setLikeCount(prev => optimisticLiked ? prev + 1 : Math.max(prev - 1, 0));
    try {
      const result = await contentApi.like(reel.id);
      setLiked(result.liked);
      setLikeCount(result.likeCount);
    } catch {
      setLiked(liked);
      setLikeCount(reel.likes);
    }
  };

  const handleFollow = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFollowed(prev => !prev);
  };

  const handleProduct = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowComment(false);
    setShowProduct(prev => !prev);
  };

  const handleComment = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowProduct(false);
    setShowComment(prev => !prev);
  };

  // 双击点赞逻辑
  const handleDoubleTap = useCallback((e: React.TouchEvent) => {
    const now = Date.now();
    const timeSinceLastTap = now - lastTapRef.current;

    if (timeSinceLastTap < 300 && timeSinceLastTap > 0) {
      // 双击触发
      if (tapTimeoutRef.current) {
        clearTimeout(tapTimeoutRef.current);
        tapTimeoutRef.current = null;
      }

      // 如果未点赞，则点赞
      if (!liked) {
        setLiked(true);
        setLikeCount(prev => prev + 1);
      }

      // 添加爱心动画
      const touch = e.changedTouches[0];
      const rect = e.currentTarget.getBoundingClientRect();
      const x = touch.clientX - rect.left;
      const y = touch.clientY - rect.top;
      const animId = `anim_${Date.now()}_${Math.random()}`;
      setLikeAnimations(prev => [...prev, { id: animId, x, y }]);

      lastTapRef.current = 0;
    } else {
      // 单击，等待判断是否双击
      lastTapRef.current = now;
      if (tapTimeoutRef.current) clearTimeout(tapTimeoutRef.current);
      tapTimeoutRef.current = setTimeout(() => {
        // 单击逻辑（如果需要）
        tapTimeoutRef.current = null;
      }, 300);
    }
  }, [liked]);

  const handleAnimationComplete = useCallback((id: string) => {
    setLikeAnimations(prev => prev.filter(a => a.id !== id));
  }, []);

  const actionBottom = '16px';
  const infoBottom = '12px';

  return (
    <div className="relative w-full h-full flex-shrink-0 overflow-hidden bg-black">
      <img
        src={reel.cover}
        alt={reel.title}
        className="absolute inset-0 w-full h-full object-cover"
        style={{ objectPosition: 'center top' }}
      />
      <div
        className="absolute inset-0"
        style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.18) 40%, rgba(0,0,0,0.0) 100%)' }}
      />

      {/* 双击区域 */}
      <div
        className="absolute inset-0"
        onTouchEnd={handleDoubleTap}
      />

      {/* 双击点赞动画 */}
      {likeAnimations.map(anim => (
        <LikeAnimation
          key={anim.id}
          id={anim.id}
          x={anim.x}
          y={anim.y}
          onComplete={handleAnimationComplete}
        />
      ))}

      {/* 右侧操作栏 */}
      <div className="absolute right-3 flex flex-col items-center gap-5 z-10" style={{ bottom: actionBottom }}>
        <div className="relative flex flex-col items-center">
          <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-white">
            <img src={reel.authorAvatar} alt={reel.author} className="w-full h-full object-cover" />
          </div>
          <button
            onClick={handleFollow}
            className="absolute -bottom-2.5 w-5 h-5 flex items-center justify-center rounded-full active:opacity-70 transition-colors"
            style={{ background: followed ? '#999' : '#FF4D4F' }}
          >
            <i className={`${followed ? 'ri-check-line' : 'ri-add-line'} text-white text-xs`} />
          </button>
        </div>

        <button onClick={handleLike} className="flex flex-col items-center gap-1 active:scale-90 transition-transform">
          <div className="w-10 h-10 flex items-center justify-center">
            <i className={`${liked ? 'ri-heart-3-fill' : 'ri-heart-3-line'} text-3xl ${liked ? 'text-[#FF4D4F]' : 'text-white'}`} />
          </div>
          <span className="text-white text-[11px] font-medium">{formatCount(likeCount)}</span>
        </button>

        <button onClick={handleComment} className="flex flex-col items-center gap-1 active:scale-90 transition-transform">
          <div className="w-10 h-10 flex items-center justify-center">
            <i className={`ri-chat-3-${showComment ? 'fill' : 'line'} text-3xl ${showComment ? 'text-[#FFD700]' : 'text-white'}`} />
          </div>
          <span className="text-white text-[11px] font-medium">{formatCount(reel.comments)}</span>
        </button>

        <button className="flex flex-col items-center gap-1 active:scale-90 transition-transform">
          <div className="w-10 h-10 flex items-center justify-center">
            <i className="ri-share-forward-line text-3xl text-white" />
          </div>
          <span className="text-white text-[11px] font-medium">{formatCount(reel.shares)}</span>
        </button>

        {reel.productId && (
          <button onClick={handleProduct} className="flex flex-col items-center gap-1 active:scale-90 transition-transform">
            <div className="w-10 h-10 flex items-center justify-center">
              <i className={`ri-shopping-bag-2-${showProduct ? 'fill' : 'line'} text-3xl ${showProduct ? 'text-[#FF8C2A]' : 'text-white'}`} />
            </div>
            <span className="text-white text-[11px] font-medium">购物</span>
          </button>
        )}
      </div>

      {/* 底部信息 */}
      <div className="absolute left-0 right-14 px-4 z-10" style={{ bottom: infoBottom }}>
        <div className="flex items-center gap-2 mb-2">
          <span className="text-white font-semibold text-sm">@{reel.author}</span>
        </div>
        <p className="text-white text-sm font-medium leading-snug line-clamp-2 mb-2">{reel.title}</p>
        <p className="text-white/75 text-xs leading-relaxed line-clamp-2 mb-2">{reel.desc}</p>
        <div className="flex flex-wrap gap-1.5">
          {reel.tags.map(tag => (
            <span key={tag} className="text-[#4FC3F7] text-xs font-medium">#{tag}</span>
          ))}
        </div>
      </div>

      {showComment && (
        <CommentSheet postId={reel.id} totalCount={reel.comments} onClose={() => setShowComment(false)} />
      )}
      {showProduct && reel.productId && (
        <ProductSheet reel={reel} onClose={() => setShowProduct(false)} />
      )}
    </div>
  );
}

// ─── 主组件 ──────────────────────────────────────────────────
export default function ReelFeed({ pageActive = true }: { pageActive?: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [items, setItems] = useState<ReelVideo[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const startY = useRef(0);
  const isDragging = useRef(false);
  const [pullDistance, setPullDistance] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const PULL_THRESHOLD = 80;

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    startY.current = e.touches[0].clientY;
    isDragging.current = true;
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isDragging.current) return;
    const deltaY = e.touches[0].clientY - startY.current;

    // 下拉刷新：在第一个视频时向下拉
    if (activeIndex === 0 && deltaY > 0 && !refreshing) {
      const dist = Math.min(deltaY * 0.5, 120);
      setPullDistance(dist);
      return;
    }
  }, [activeIndex, refreshing]);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (!isDragging.current) return;
    isDragging.current = false;

    // 处理下拉刷新
    if (pullDistance > 0) {
      if (pullDistance >= PULL_THRESHOLD && !refreshing) {
        setRefreshing(true);
        setPullDistance(PULL_THRESHOLD);
        contentApi.reels(1, 20).then((pageData) => {
          const records = pageRecords(pageData).map(toReelVideo);
          setItems(records);
          setPage(1);
          setHasMore(records.length >= 20);
          setActiveIndex(0);
        }).finally(() => {
          setRefreshing(false);
          setPullDistance(0);
        });
      } else {
        setPullDistance(0);
      }
      return;
    }

    const deltaY = startY.current - e.changedTouches[0].clientY;
    if (Math.abs(deltaY) < 50) return;
    if (deltaY > 0 && activeIndex < items.length - 1) {
      setActiveIndex(prev => prev + 1);
    } else if (deltaY < 0 && activeIndex > 0) {
      setActiveIndex(prev => prev - 1);
    }
  }, [activeIndex, items.length, pullDistance, refreshing]);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    contentApi.reels(1, 20).then((pageData) => {
      if (!mounted) return;
      const records = pageRecords(pageData).map(toReelVideo);
      setItems(records);
      setPage(1);
      setHasMore(records.length >= 20);
    }).finally(() => {
      if (mounted) setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // 无限加载
  useEffect(() => {
    if (activeIndex >= items.length - 3 && !loading && hasMore) {
      setLoading(true);
      const nextPage = page + 1;
      contentApi.reels(nextPage, 20).then((pageData) => {
        const records = pageRecords(pageData).map(toReelVideo);
        setItems(prev => [...prev, ...records]);
        setPage(nextPage);
        setHasMore(records.length >= 20);
      }).finally(() => {
        setLoading(false);
      });
    }
  }, [activeIndex, hasMore, items.length, loading, page]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full overflow-hidden relative"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <style>{`
        @keyframes sheetUp {
          from { opacity: 0; transform: translateY(40px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes spinRefresh {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes likeHeartAnim {
          0% {
            opacity: 0;
            transform: translate(-50%, -50%) scale(0.5);
          }
          15% {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1.2);
          }
          30% {
            transform: translate(-50%, -50%) scale(1);
          }
          100% {
            opacity: 0;
            transform: translate(-50%, -120%) scale(1.3);
          }
        }
      `}</style>

      {/* 下拉刷新指示器 */}
      {(pullDistance > 0 || refreshing) && (
        <div
          className="absolute top-0 left-0 right-0 z-50 flex items-center justify-center"
          style={{
            height: `${pullDistance}px`,
            transition: refreshing ? 'none' : 'height 0.2s ease',
          }}
        >
          <div className="flex items-center gap-2 bg-black/50 backdrop-blur-sm rounded-full px-4 py-2">
            {refreshing ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full" style={{ animation: 'spinRefresh 0.8s linear infinite' }} />
                <span className="text-white text-xs">刷新中...</span>
              </>
            ) : pullDistance >= PULL_THRESHOLD ? (
              <>
                <i className="ri-arrow-up-line text-white text-sm" />
                <span className="text-white text-xs">松手刷新</span>
              </>
            ) : (
              <>
                <i className="ri-arrow-down-line text-white text-sm" />
                <span className="text-white text-xs">下拉刷新</span>
              </>
            )}
          </div>
        </div>
      )}

      <div
        className="flex flex-col transition-transform duration-300 ease-out"
        style={{
          height: `${Math.max(items.length, 1) * 100}%`,
          transform: `translateY(calc(-${items.length ? (activeIndex / items.length) * 100 : 0}% + ${pullDistance}px))`,
        }}
      >
        {items.map((reel, idx) => (
          <div key={reel.id} style={{ height: `${100 / items.length}%` }}>
            <ReelItem reel={reel} isActive={idx === activeIndex} pageActive={pageActive} />
          </div>
        ))}
      </div>

      {loading && (
        <div
          className="absolute left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/40 backdrop-blur-sm rounded-full px-3 py-1.5"
          style={{ bottom: '12px' }}
        >
          <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
          <span className="text-white text-xs">加载更多</span>
        </div>
      )}
    </div>
  );
}

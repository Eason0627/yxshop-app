import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { contentApi, topicApi } from '../../../api';
import type { ContentPostVo, TopicVo } from '../../../types/backend';
import { pageRecords, parseJsonArray } from '../../../utils/backendMappers';

type ContentBlock = {
  type: 'text' | 'image';
  content?: string;
  url?: string;
};

/** 检测 contentBlocks 是否为 WangEditor HTML 格式 */
function isHtmlContent(value?: string): boolean {
  if (!value) return false;
  const t = value.trim();
  return t.startsWith('<');
}

function formatNumber(num = 0) {
  if (num >= 10000) return `${(num / 10000).toFixed(1)}w`;
  return String(num);
}

function formatPublishedTime(value?: string) {
  if (!value) return '';
  const time = new Date(value).getTime();
  if (Number.isNaN(time)) return '';
  const diff = Date.now() - time;
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;
  if (diff < hour) return `${Math.max(1, Math.floor(diff / minute))}分钟前`;
  if (diff < day) return `${Math.floor(diff / hour)}小时前`;
  if (diff < day * 30) return `${Math.floor(diff / day)}天前`;
  return new Date(value).toLocaleDateString();
}

function parseContentBlocks(value?: string): ContentBlock[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) return parsed as ContentBlock[];
  } catch {
    // 后端也允许纯文本。
  }
  return [{ type: 'text', content: value }];
}

export default function TopicPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [topic, setTopic] = useState<TopicVo | null>(null);
  const [relatedPosts, setRelatedPosts] = useState<ContentPostVo[]>([]);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [collected, setCollected] = useState(false);

  useEffect(() => {
    if (!id) return;
    let mounted = true;
    setLoading(true);
    Promise.all([
      topicApi.detail(id),
      contentApi.feed({ topicId: id, page: 1, size: 10, sortBy: 'hot' }),
    ]).then(([topicDetail, postPage]) => {
      if (!mounted) return;
      setTopic(topicDetail);
      setRelatedPosts(pageRecords(postPage));
    }).catch(() => {
      if (mounted) setTopic(null);
    }).finally(() => {
      if (mounted) setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, [id]);

  const contentBlocks = useMemo(() => parseContentBlocks(topic?.contentBlocks), [topic?.contentBlocks]);
  const htmlMode = isHtmlContent(topic?.contentBlocks);
  const likeCount = (topic?.likes || 0) + (liked ? 1 : 0);

  if (loading) {
    return (
      <div className="fixed inset-0 bg-white flex flex-col items-center justify-center">
        <div className="w-6 h-6 border-2 border-[#165DFF] border-t-transparent rounded-full animate-spin" />
        <p className="text-[#999] text-sm mt-3">加载中...</p>
      </div>
    );
  }

  if (!topic) {
    return (
      <div className="fixed inset-0 bg-white flex flex-col items-center justify-center">
        <i className="ri-file-unknown-line text-5xl text-[#CCC] mb-4" />
        <p className="text-[#999] text-sm">话题不存在</p>
        <button className="mt-4 px-6 py-2 bg-[#165DFF] text-white text-sm rounded-full" onClick={() => navigate(-1)}>
          返回
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-white flex flex-col">
      <div className="flex-shrink-0 bg-white/90 backdrop-blur-sm border-b border-[#F0F0F0] z-50" style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
        <div className="flex items-center h-[44px] px-4">
          <button onClick={() => navigate(-1)} className="w-8 h-8 flex items-center justify-center active:opacity-60 mr-2">
            <i className="ri-arrow-left-line text-xl text-[#333]" />
          </button>
          <div className="flex-1 flex items-center justify-center">
            <span className="text-base font-medium text-[#333]">话题详情</span>
          </div>
          <button className="w-8 h-8 flex items-center justify-center active:opacity-60">
            <i className="ri-share-forward-line text-xl text-[#333]" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto" style={{ paddingBottom: '72px', WebkitOverflowScrolling: 'touch' }}>
        {topic.coverImage && (
          <div className="w-full overflow-hidden" style={{ maxHeight: '280px' }}>
            <img src={topic.coverImage} alt={topic.title} className="w-full h-[280px] object-cover object-top" loading="lazy" />
          </div>
        )}

        <div className="px-4 pt-4 pb-3">
          <h1 className="text-lg font-semibold text-[#1A1A1A] leading-snug mb-3">{topic.title}</h1>
          <div className="flex items-center gap-3">
            {topic.authorAvatar ? (
              <img src={topic.authorAvatar} alt={topic.authorName || '作者'} className="w-10 h-10 rounded-full object-cover flex-shrink-0 border-2 border-[#F0F0F0]" loading="lazy" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-[#EEF3FF] flex-shrink-0 flex items-center justify-center">
                <i className="ri-user-line text-lg text-[#165DFF]" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-[#333]">{topic.authorName || '平台用户'}</p>
              <p className="text-xs text-[#999]">{formatPublishedTime(topic.publishedAt)} 发布</p>
            </div>
            <button className="px-4 py-1.5 bg-[#165DFF] text-white text-xs rounded-full font-medium active:opacity-80">
              + 关注
            </button>
          </div>
        </div>

        <div className="mx-4 mb-4 px-4 py-3 bg-[#F8F9FF] rounded-xl flex items-center justify-around">
          <div className="flex flex-col items-center gap-0.5">
            <span className="text-base font-semibold text-[#165DFF]">{formatNumber(topic.views)}</span>
            <span className="text-[10px] text-[#999]">浏览</span>
          </div>
          <div className="w-px h-8 bg-[#E8EAFF]" />
          <div className="flex flex-col items-center gap-0.5">
            <span className="text-base font-semibold text-[#FF4D4F]">{formatNumber(likeCount)}</span>
            <span className="text-[10px] text-[#999]">点赞</span>
          </div>
          <div className="w-px h-8 bg-[#E8EAFF]" />
          <div className="flex flex-col items-center gap-0.5">
            <span className="text-base font-semibold text-[#333]">{formatNumber(relatedPosts.length)}</span>
            <span className="text-[10px] text-[#999]">相关内容</span>
          </div>
        </div>

        {/* 话题内容：兼容旧 JSON 块格式与新 WangEditor HTML 格式 */}
        {htmlMode ? (
          /* 新格式：WangEditor 输出的 HTML，直接渲染 */
          <div
            className="px-4 pb-4 wang-content"
            dangerouslySetInnerHTML={{ __html: topic.contentBlocks || '' }}
          />
        ) : (
          /* 旧格式：自定义 JSON 块数组 */
          <div className="px-4 pb-2">
            {contentBlocks.map((block, idx) => (
              <div key={idx} className="mb-4">
                {block.type === 'text' ? (
                  <p className="text-sm text-[#444] leading-relaxed whitespace-pre-line">{block.content}</p>
                ) : block.type === 'image' && block.url ? (
                  <div className="rounded-xl overflow-hidden">
                    <img src={block.url} alt="" className="w-full h-auto object-cover object-top rounded-xl" loading="lazy" />
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        )}

        <div className="h-2 bg-[#F5F5F5]" />

        <div className="px-4 pt-4 pb-2">
          <div className="flex items-center gap-2 mb-4">
            <i className="ri-compass-3-line text-base text-[#333]" />
            <h2 className="text-base font-semibold text-[#333]">相关种草内容</h2>
            <span className="text-sm text-[#999]">({relatedPosts.length})</span>
          </div>
          {relatedPosts.length > 0 ? (
            relatedPosts.map((post) => (
              <button
                key={post.id}
                type="button"
                className="w-full flex gap-3 py-3 border-b border-[#F8F8F8] last:border-0 text-left active:opacity-80"
                onClick={() => navigate(`/topic/${post.topicId || topic.id}`)}
              >
                <img
                  src={post.coverImage || parseJsonArray(post.images)[0] || ''}
                  alt={post.title}
                  className="w-20 h-20 rounded-xl object-cover bg-[#F5F5F5] flex-shrink-0"
                  loading="lazy"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-[#333] font-medium line-clamp-2 mb-2">{post.title}</p>
                  <p className="text-xs text-[#999] line-clamp-2 mb-2">{post.content}</p>
                  <div className="flex items-center gap-3 text-[10px] text-[#BBB]">
                    <span><i className="ri-heart-line" /> {formatNumber(post.likeCount)}</span>
                    <span><i className="ri-chat-1-line" /> {formatNumber(post.commentCount)}</span>
                    <span><i className="ri-eye-line" /> {formatNumber(post.viewCount)}</span>
                  </div>
                </div>
              </button>
            ))
          ) : (
            <div className="py-8 text-center">
              <i className="ri-inbox-line text-4xl text-[#DDD] mb-2" />
              <p className="text-sm text-[#999]">暂无相关内容</p>
            </div>
          )}
        </div>
      </div>

      <div className="flex-shrink-0 bg-white border-t border-[#F0F0F0] px-4 py-2" style={{ paddingBottom: 'calc(8px + env(safe-area-inset-bottom, 0px))' }}>
        <div className="flex items-center gap-3">
          <div className="flex-1 flex items-center gap-2 h-9 bg-[#F5F5F5] rounded-full px-4 text-sm text-[#999]">
            <i className="ri-chat-3-line" />
            <span>说点什么...</span>
          </div>
          <button className="flex flex-col items-center gap-0.5 active:opacity-60" onClick={() => setLiked((prev) => !prev)}>
            <div className="w-6 h-6 flex items-center justify-center">
              <i className={`ri-heart-${liked ? 'fill' : 'line'} text-xl ${liked ? 'text-[#FF4D4F]' : 'text-[#666]'}`} />
            </div>
            <span className={`text-[10px] ${liked ? 'text-[#FF4D4F]' : 'text-[#999]'}`}>{formatNumber(likeCount)}</span>
          </button>
          <button className="flex flex-col items-center gap-0.5 active:opacity-60" onClick={() => setCollected((prev) => !prev)}>
            <div className="w-6 h-6 flex items-center justify-center">
              <i className={`ri-star-${collected ? 'fill' : 'line'} text-xl ${collected ? 'text-[#FAAD14]' : 'text-[#666]'}`} />
            </div>
            <span className={`text-[10px] ${collected ? 'text-[#FAAD14]' : 'text-[#999]'}`}>收藏</span>
          </button>
          <button className="flex flex-col items-center gap-0.5 active:opacity-60">
            <div className="w-6 h-6 flex items-center justify-center">
              <i className="ri-share-forward-line text-xl text-[#666]" />
            </div>
            <span className="text-[#999] text-[10px]">分享</span>
          </button>
        </div>
      </div>
    </div>
  );
}

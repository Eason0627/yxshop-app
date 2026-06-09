import { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import { contentApi } from '../../../api/content';
import { uploadFile, apiClient } from '../../../api/client';
import type { TopicVo } from '../../../types/backend';

const MAX_IMAGES = 9;

export default function PostCreatePage() {
  const navigate = useNavigate();
  const { isLoggedIn, userInfo } = useAuth();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [images, setImages] = useState<string[]>([]);          // uploaded URLs
  const [uploadingCount, setUploadingCount] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [topics, setTopics] = useState<TopicVo[]>([]);
  const [selectedTopicId, setSelectedTopicId] = useState<number | null>(null);
  const [topicSheetOpen, setTopicSheetOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Redirect if not logged in
  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/profile', { replace: true });
    }
  }, [isLoggedIn, navigate]);

  // Load topics
  useEffect(() => {
    apiClient.get<{ records: TopicVo[]; total: number }>('/app/content/topics?pageSize=50')
      .then((res: any) => {
        const list = Array.isArray(res) ? res : (res?.records || []);
        setTopics(list);
      })
      .catch(() => undefined);
  }, []);

  // Auto-resize textarea
  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${e.target.scrollHeight}px`;
  };

  const handlePickImages = () => {
    if (images.length + uploadingCount >= MAX_IMAGES) return;
    fileInputRef.current?.click();
  };

  const handleFilesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    e.target.value = '';

    const remaining = MAX_IMAGES - images.length - uploadingCount;
    const toUpload = files.slice(0, remaining);

    setUploadingCount((c) => c + toUpload.length);

    const results = await Promise.allSettled(
      toUpload.map((file) => uploadFile(file, 'post'))
    );

    const uploaded: string[] = [];
    results.forEach((r) => {
      if (r.status === 'fulfilled') uploaded.push(r.value);
    });

    setImages((prev) => [...prev, ...uploaded]);
    setUploadingCount((c) => c - toUpload.length);
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const selectedTopic = topics.find((t) => t.id === selectedTopicId);
  const canSubmit = content.trim().length > 0 && uploadingCount === 0 && !submitting;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      const resolvedTitle = title.trim() || content.trim().slice(0, 50);
      await contentApi.publish({
        title: resolvedTitle,
        content: content.trim(),
        images: images.join(','),
        coverImage: images[0] || undefined,
        topicId: selectedTopicId ?? undefined,
        type: 'post',
      });
      navigate(-1);
    } catch (err: any) {
      alert(err?.message || '发布失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full h-full bg-white flex flex-col">
      {/* Header */}
      <div className="flex items-center h-[50px] px-4 border-b border-[#F0F0F0] flex-shrink-0">
        <button
          onClick={() => navigate(-1)}
          className="w-8 h-8 flex items-center justify-center active:opacity-70 flex-shrink-0"
        >
          <i className="ri-close-line text-xl text-[#333]" />
        </button>
        <span className="flex-1 text-center text-base font-semibold text-[#333]">发帖</span>
        <button
          onClick={handleSubmit}
          disabled={!canSubmit}
          className="px-4 h-8 rounded-full text-sm font-medium transition-colors flex-shrink-0"
          style={{
            background: canSubmit ? '#FF6B00' : '#F0F0F0',
            color: canSubmit ? '#fff' : '#bbb',
          }}
        >
          {submitting ? '发布中…' : '发布'}
        </button>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto px-4 pt-4 pb-8">
        {/* User info */}
        <div className="flex items-center gap-2.5 mb-4">
          {userInfo?.avatar ? (
            <img src={userInfo.avatar} className="w-9 h-9 rounded-full object-cover flex-shrink-0" alt="avatar" />
          ) : (
            <div className="w-9 h-9 rounded-full bg-[#FFE8D6] flex items-center justify-center flex-shrink-0">
              <i className="ri-user-line text-base text-[#FF6B00]" />
            </div>
          )}
          <span className="text-sm font-medium text-[#333]">
            {userInfo?.nickname || userInfo?.phone || '用户'}
          </span>
        </div>

        {/* Title */}
        <input
          type="text"
          maxLength={50}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="添加标题，让更多人看到你的内容"
          className="w-full text-base font-semibold text-[#333] placeholder-[#CCC] border-none outline-none bg-transparent mb-3 leading-snug"
        />

        {/* Content */}
        <textarea
          ref={textareaRef}
          value={content}
          onChange={handleContentChange}
          placeholder="分享你的生活，让大家看到你的精彩内容…"
          rows={5}
          className="w-full text-[14px] text-[#333] placeholder-[#CCC] border-none outline-none bg-transparent resize-none leading-relaxed"
          style={{ minHeight: '120px' }}
        />

        {/* Image grid */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          {images.map((url, i) => (
            <div key={url + i} className="relative aspect-square rounded-xl overflow-hidden bg-[#F5F5F5]">
              <img src={url} alt="" className="w-full h-full object-cover" />
              <button
                onClick={() => removeImage(i)}
                className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/50 flex items-center justify-center"
              >
                <i className="ri-close-line text-[11px] text-white" />
              </button>
            </div>
          ))}

          {/* Uploading placeholders */}
          {Array.from({ length: uploadingCount }).map((_, i) => (
            <div key={`uploading-${i}`} className="aspect-square rounded-xl bg-[#F5F5F5] flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-[#FF6B00] border-t-transparent rounded-full animate-spin" />
            </div>
          ))}

          {/* Add button */}
          {images.length + uploadingCount < MAX_IMAGES && (
            <button
              onClick={handlePickImages}
              className="aspect-square rounded-xl border-2 border-dashed border-[#E0E0E0] flex flex-col items-center justify-center gap-1 active:bg-[#F5F5F5] transition-colors"
            >
              <i className="ri-image-add-line text-2xl text-[#CCC]" />
              <span className="text-[11px] text-[#CCC]">添加图片</span>
            </button>
          )}
        </div>

        {/* Topic selector */}
        <div className="mt-5 pt-4 border-t border-[#F0F0F0]">
          <button
            onClick={() => setTopicSheetOpen(true)}
            className="flex items-center gap-2 text-[13px] active:opacity-70 transition-opacity"
          >
            <i className="ri-hashtag text-[#FF6B00] text-base" />
            {selectedTopic ? (
              <span className="text-[#FF6B00] font-medium">#{selectedTopic.title || (selectedTopic as any).name}</span>
            ) : (
              <span className="text-[#999]">选择话题 #</span>
            )}
            <i className="ri-arrow-right-s-line text-[#CCC] ml-auto" />
          </button>
        </div>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleFilesChange}
      />

      {/* Topic bottom sheet */}
      {topicSheetOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end" onClick={() => setTopicSheetOpen(false)}>
          <div
            className="bg-white rounded-t-2xl max-h-[60vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 pt-4 pb-3 border-b border-[#F0F0F0] flex-shrink-0">
              <span className="text-[15px] font-semibold text-[#333]">选择话题</span>
              <button onClick={() => setTopicSheetOpen(false)}>
                <i className="ri-close-line text-xl text-[#999]" />
              </button>
            </div>
            <div className="overflow-y-auto flex-1 p-4">
              {/* Clear selection */}
              <button
                onClick={() => { setSelectedTopicId(null); setTopicSheetOpen(false); }}
                className="w-full flex items-center gap-3 py-3 border-b border-[#F0F0F0] active:bg-[#F5F5F5] rounded-lg px-2"
              >
                <div className="w-8 h-8 rounded-full bg-[#F5F5F5] flex items-center justify-center flex-shrink-0">
                  <i className="ri-close-line text-[#999] text-base" />
                </div>
                <span className="text-[14px] text-[#999]">不选话题</span>
              </button>

              {topics.map((topic) => {
                const isSelected = topic.id === selectedTopicId;
                return (
                  <button
                    key={String(topic.id)}
                    onClick={() => { setSelectedTopicId(topic.id as number); setTopicSheetOpen(false); }}
                    className="w-full flex items-center gap-3 py-3 border-b border-[#F0F0F0] last:border-none active:bg-[#FFF4E6] rounded-lg px-2 transition-colors"
                  >
                    {(topic as any).coverImage || (topic as any).image ? (
                      <img
                        src={(topic as any).coverImage || (topic as any).image}
                        className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                        alt=""
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-[#FFF4E6] flex items-center justify-center flex-shrink-0">
                        <i className="ri-hashtag text-[#FF6B00] text-base" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0 text-left">
                      <p className={`text-[14px] font-medium truncate ${isSelected ? 'text-[#FF6B00]' : 'text-[#333]'}`}>
                        #{(topic as any).title || (topic as any).name}
                      </p>
                      {((topic as any).postCount || (topic as any).views) ? (
                        <p className="text-[11px] text-[#999] mt-0.5">
                          {(topic as any).views ? `${(topic as any).views}次浏览` : ''}
                        </p>
                      ) : null}
                    </div>
                    {isSelected && <i className="ri-check-line text-[#FF6B00] text-lg flex-shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

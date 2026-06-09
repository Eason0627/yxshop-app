interface Block {
  type: 'text' | 'image';
  content: string;
}

interface DetailContentProps {
  description?: string;
}

function parseBlocks(raw?: string): Block[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0 && typeof parsed[0].type === 'string') {
      // New JSON block format
      return parsed
        .filter((b: any) => b.content)
        .map((b: any) => ({
          type: b.type === 'image' ? 'image' : 'text',
          content: String(b.content),
        }));
    }
  } catch {
    // Not JSON
  }
  // Legacy plain text — render as a single text block
  return raw.trim() ? [{ type: 'text', content: raw }] : [];
}

export default function DetailContent({ description }: DetailContentProps) {
  if (!description || description.trim() === '' || description.trim() === '<p><br></p>') return null;

  // 判断是否为 HTML 内容（富文本编辑器输出）
  const isHtml = /<[a-z][\s\S]*>/i.test(description);

  if (isHtml) {
    return (
      <div className="bg-white px-4 py-4 mb-2">
        <h3 className="text-sm font-semibold text-[#333] mb-3">商品详情</h3>
        <div
          className="text-[13px] text-[#555] leading-relaxed product-detail-html"
          dangerouslySetInnerHTML={{ __html: description }}
        />
      </div>
    );
  }

  const blocks = parseBlocks(description);
  if (blocks.length === 0) return null;

  return (
    <div className="bg-white px-4 py-4 mb-2">
      <h3 className="text-sm font-semibold text-[#333] mb-3">商品详情</h3>
      <div className="space-y-3">
        {blocks.map((block, idx) => {
          if (block.type === 'image') {
            return (
              <img
                key={idx}
                src={block.content}
                alt={`商品详情图${idx + 1}`}
                className="w-full rounded-lg bg-[#F7F7F7] block"
                loading="lazy"
              />
            );
          }
          return (
            <p key={idx} className="text-[13px] text-[#555] leading-relaxed whitespace-pre-line">
              {block.content}
            </p>
          );
        })}
      </div>
    </div>
  );
}

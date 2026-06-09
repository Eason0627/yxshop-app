interface TopicCardProps {
  id: string;
  title: string;
  image: string;
  likes: number;
  comments: number;
  author: string;
  avatar: string;
}

export default function TopicCard({ id, title, image, likes, comments, author, avatar }: TopicCardProps) {
  const formatNumber = (num: number) => {
    if (num >= 10000) {
      return `${(num / 10000).toFixed(1)}万`;
    }
    return num.toString();
  };

  return (
    <div className="bg-white rounded-xl overflow-hidden shadow-sm active:opacity-80 transition-opacity">
      <div className="relative w-full">
        <img src={image} alt={title} className="w-full h-auto object-cover" />
      </div>
      <div className="p-3">
        <h4 className="text-sm font-medium text-[#333333] mb-3 line-clamp-2 leading-relaxed">
          {title}
        </h4>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src={avatar} alt={author} className="w-6 h-6 rounded-full object-cover" />
            <span className="text-xs text-[#666666]">{author}</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-[#999999]">
            <div className="flex items-center gap-1">
              <i className="ri-heart-line text-sm"></i>
              <span>{formatNumber(likes)}</span>
            </div>
            <div className="flex items-center gap-1">
              <i className="ri-chat-3-line text-sm"></i>
              <span>{formatNumber(comments)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

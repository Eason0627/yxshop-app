interface DetailImagesProps {
  images: string[];
}

export default function DetailImages({ images }: DetailImagesProps) {
  if (images.length === 0) return null;

  return (
    <div className="bg-white px-4 py-4 mb-2">
      <h3 className="text-sm font-semibold text-[#333] mb-3">商品详情</h3>
      <div className="space-y-3">
        {images.map((image, index) => (
          <img
            key={`${image}-${index}`}
            src={image}
            alt={`商品详情图${index + 1}`}
            className="w-full rounded-lg bg-[#F7F7F7]"
          />
        ))}
      </div>
    </div>
  );
}

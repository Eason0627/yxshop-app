
import { useNavigate } from 'react-router-dom';

interface Category {
  id: string;
  name: string;
  icon: string;
  count: number;
}

interface CategoryGridProps {
  categories: Category[];
}

const categoryImages: Record<string, string> = {
  '数码': '/api/static/images/cg_digital_v2.jpg',
  '运动': '/api/static/images/cg_sport_v2.jpg',
  '箱包': '/api/static/images/cg_bag_v2.jpg',
  '生活': '/api/static/images/cg_life_v2.jpg',
  '美妆': '/api/static/images/cg_beauty_v2.jpg',
  '食品': '/api/static/images/cg_food_v2.jpg',
  '家电': '/api/static/images/cg_appliance_v2.jpg',
  '图书': '/api/static/images/cg_book_v2.jpg',
};

const fallbackImage = 'https://readdy.ai/api/search-image?query=shopping%20bag%20retail%20product%20photography%2C%20clean%20white%20background%2C%20soft%20studio%20lighting%2C%20sharp%20focus%2C%20minimalist%20composition%2C%20centered%2C%20high%20resolution%20commercial%20photo&width=120&height=120&seq=cg_default_v2&orientation=squarish';

export default function CategoryGrid({ categories }: CategoryGridProps) {
  const navigate = useNavigate();

  return (
    <div className="grid grid-cols-4 gap-y-3 gap-x-1 px-3 py-3 bg-white">
      {categories.slice(0, 8).map((category) => {
        const imgSrc = categoryImages[category.name] || fallbackImage;
        return (
          <button
            key={category.id}
            onClick={() => navigate(`/search?q=${encodeURIComponent(category.name)}`)}
            className="flex flex-col items-center gap-1 active:opacity-70 transition-opacity"
          >
            <div className="w-11 h-11 overflow-hidden rounded-lg flex items-center justify-center bg-[#F7F7F7]">
              <img
                src={imgSrc}
                alt={category.name}
                className="w-full h-full object-cover"
              />
            </div>
            <span className="text-[10px] text-[#444] truncate w-full text-center font-medium leading-tight">{category.name}</span>
          </button>
        );
      })}
    </div>
  );
}

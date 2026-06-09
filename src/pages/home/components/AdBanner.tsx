import { useNavigate } from 'react-router-dom';

interface AdBannerProps {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  link: string;
}

export default function AdBanner({ id, title, subtitle, image, link }: AdBannerProps) {
  const navigate = useNavigate();

  return (
    <button
      onClick={() => navigate(link)}
      className="relative w-full h-[187.5px] overflow-hidden rounded-xl active:opacity-90 transition-opacity"
    >
      <img 
        src={image} 
        alt={title}
        className="w-full h-full object-cover"
      />
      
      <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-transparent flex flex-col justify-center px-6">
        <h3 className="text-white text-2xl font-bold mb-2">{title}</h3>
        <p className="text-white/90 text-sm mb-4">{subtitle}</p>
        <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full self-start">
          <span className="text-white text-xs font-medium">立即参与</span>
          <i className="ri-arrow-right-line text-white text-sm"></i>
        </div>
      </div>
    </button>
  );
}

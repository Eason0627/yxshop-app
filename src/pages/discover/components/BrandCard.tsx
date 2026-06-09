
interface Brand {
  id: string;
  name: string;
  logo: string;
  description: string;
  discount: string;
  followers?: string;
  productCount?: number;
  rating?: number;
}

interface BrandCardProps {
  brand: Brand;
  onClick?: () => void;
}

export default function BrandCard({ brand, onClick }: BrandCardProps) {
  const { name, logo, description, discount } = brand;
  return (
    <div
      className="flex flex-col items-center cursor-pointer active:opacity-75 transition-opacity"
      onClick={onClick}
    >
      <div className="w-full aspect-square bg-[#F5F5F5] rounded-xl overflow-hidden flex items-center justify-center mb-1.5">
        <img src={logo} alt={name} className="w-full h-full object-cover" />
      </div>
      <p className="text-[11px] font-semibold text-[#333] truncate w-full text-center">{name}</p>
      <div className="bg-[#FFF1F0] text-[#FF4D4F] text-[9px] px-1.5 py-0.5 rounded mt-0.5 truncate max-w-full">
        {discount}
      </div>
    </div>
  );
}

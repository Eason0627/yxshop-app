
import Skeleton from '../../../components/base/Skeleton';

export default function HomeSkeleton() {
  return (
    <div className="pt-14 pb-20 px-4">
      <Skeleton className="w-full h-48 mb-6" />
      
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="flex flex-col items-center gap-2">
            <Skeleton variant="circular" className="w-14 h-14" />
            <Skeleton className="w-12 h-3" />
          </div>
        ))}
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        {[...Array(6)].map((_, i) => (
          <div key={i}>
            <Skeleton className="w-full aspect-square mb-2" />
            <Skeleton className="w-3/4 h-4 mb-2" />
            <Skeleton className="w-1/2 h-4" />
          </div>
        ))}
      </div>
    </div>
  );
}

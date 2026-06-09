
import { useRef, useEffect, useState, useCallback } from 'react';
import type { WaterfallItem } from '../../../types/waterfall';
import WaterfallCard from './WaterfallCard';
import PodiumCard from './PodiumCard';
import ActivityWaterfallCard from './ActivityWaterfallCard';

interface MasonryGridProps {
  items: WaterfallItem[];
  columnCount?: number;
  gap?: number;
}

export default function MasonryGrid({ items, columnCount = 2, gap = 10 }: MasonryGridProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [cols, setCols] = useState<WaterfallItem[][]>(() =>
    Array.from({ length: columnCount }, () => [])
  );

  const buildCols = useCallback(() => {
    const newCols: WaterfallItem[][] = Array.from({ length: columnCount }, () => []);
    const colHeights: number[] = new Array(columnCount).fill(0);

    items.forEach((item) => {
      // 颁奖台和活动卡片高度估算大一些，让它们自然分配到较短的列
      let estimatedHeight: number;
      if (item.type === 'podium') {
        estimatedHeight = 380;
      } else if (item.type === 'activityCard') {
        estimatedHeight = 200;
      } else {
        estimatedHeight = item.imageRatio * 180 + 120;
      }
      const shortest = colHeights.indexOf(Math.min(...colHeights));
      newCols[shortest].push(item);
      colHeights[shortest] += estimatedHeight;
    });

    setCols(newCols);
  }, [items, columnCount]);

  useEffect(() => {
    buildCols();
  }, [buildCols]);

  const renderItem = (item: WaterfallItem) => {
    if (item.type === 'podium') {
      return <PodiumCard key={item.id} item={item} />;
    }
    if (item.type === 'activityCard') {
      return <ActivityWaterfallCard key={item.id} item={item} />;
    }
    return <WaterfallCard key={item.id} item={item} />;
  };

  return (
    <div ref={containerRef} className="flex w-full" style={{ gap: `${gap}px` }}>
      {cols.map((colItems, ci) => (
        <div key={ci} className="flex-1 flex flex-col min-w-0">
          {colItems.map((item) => renderItem(item))}
        </div>
      ))}
    </div>
  );
}

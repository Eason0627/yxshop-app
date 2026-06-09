import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { marketingApi } from '../../../api';
import type { ChannelVo } from '../../../types/backend';

interface ChannelItem {
  id: string;
  name: string;
  icon: string;
  iconColor: string;
  bgColor: string;
  path: string;
}

const emergencyChannels: ChannelItem[] = [
  {
    id: 'activity',
    name: '活动会场',
    icon: 'ri-gift-fill',
    iconColor: '#FF6B6B',
    bgColor: '#FFF0F0',
    path: '/activity',
  },
  {
    id: 'category',
    name: '全部分类',
    icon: 'ri-apps-2-fill',
    iconColor: '#14B8A6',
    bgColor: '#E6FAF7',
    path: '/category',
  },
  {
    id: 'points',
    name: '积分商城',
    icon: 'ri-coin-fill',
    iconColor: '#FAAD14',
    bgColor: '#FFFBE6',
    path: '/points-mall',
  },
  {
    id: 'discover',
    name: '发现好物',
    icon: 'ri-compass-3-fill',
    iconColor: '#1890FF',
    bgColor: '#E6F7FF',
    path: '/discover',
  },
];

export default function ChannelGrid() {
  const navigate = useNavigate();
  const [remoteChannels, setRemoteChannels] = useState<ChannelItem[]>([]);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    let mounted = true;
    marketingApi.channels()
      .then((list: ChannelVo[]) => {
        if (!mounted) return;
        const normalized = list
          .filter((channel) => channel.status !== 0)
          .map((channel) => ({
            id: String(channel.id),
            name: channel.name,
            icon: channel.icon || 'ri-apps-2-fill',
            iconColor: channel.iconColor || '#165DFF',
            bgColor: channel.bgColor || '#E8F0FF',
            path: channel.path || '/discover',
          }));
        setRemoteChannels(normalized);
        setLoadFailed(false);
      })
      .catch(() => {
        if (!mounted) return;
        setLoadFailed(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const displayChannels = loadFailed ? emergencyChannels : remoteChannels;

  return (
    <div className="grid grid-cols-4 gap-y-4 gap-x-1 px-3 py-4 bg-white">
      {displayChannels.map((channel) => (
        <button
          key={channel.id}
          onClick={() => navigate(channel.path)}
          className="flex flex-col items-center gap-1.5 active:scale-95 transition-transform"
        >
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: channel.bgColor }}
          >
            <div className="w-6 h-6 flex items-center justify-center">
              <i className={`${channel.icon} text-[22px]`} style={{ color: channel.iconColor }}></i>
            </div>
          </div>
          <span className="text-[10px] text-[#444] font-medium leading-tight whitespace-nowrap overflow-hidden text-ellipsis w-full text-center">
            {channel.name}
          </span>
        </button>
      ))}
    </div>
  );
}

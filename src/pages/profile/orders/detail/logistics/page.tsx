import { useEffect, useRef, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import SubPageNavbar from '../../../../../components/feature/SubPageNavbar';
import { fulfillmentApi, orderApi } from '../../../../../api';
import type { FulfillmentVo, OrderVo } from '../../../../../types/backend';

const statusIconMap: Record<string, { icon: string; color: string }> = {
  Received:       { icon: 'ri-checkbox-circle-fill', color: '#00B96B' },
  Delivered:      { icon: 'ri-checkbox-circle-fill', color: '#00B96B' },
  OutForDelivery: { icon: 'ri-e-bike-2-fill',        color: '#FF6B00' },
  Arrived:        { icon: 'ri-map-pin-fill',          color: '#8B5CF6' },
  InTransit:      { icon: 'ri-truck-fill',            color: '#3B82F6' },
  Collected:      { icon: 'ri-hand-heart-fill',       color: '#14B8A6' },
  Shipped:        { icon: 'ri-store-2-fill',          color: '#F59E0B' },
};

function formatDateTime(value?: string) {
  if (!value) return { date: '', time: '' };
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return { date: '', time: value };
  const p = (n: number) => String(n).padStart(2, '0');
  return {
    date: `${p(date.getMonth() + 1)}-${p(date.getDate())}`,
    time: `${p(date.getHours())}:${p(date.getMinutes())}:${p(date.getSeconds())}`,
  };
}

function getStatusText(status?: string) {
  if (status === 'Received' || status === 'Delivered') return '已签收';
  if (status === 'OutForDelivery') return '派送中';
  if (status === 'Arrived') return '已到站';
  if (status === 'InTransit') return '运输中';
  if (status === 'Collected') return '已揽收';
  return '已发货';
}

function parseAddress(snapshot?: string): string {
  if (!snapshot) return '';
  try {
    const a = JSON.parse(snapshot);
    return a.fullAddress || `${a.province || ''}${a.city || ''}${a.district || ''}${a.detail || ''}`;
  } catch { return snapshot; }
}

// 加载高德地图（单例，避免重复注入脚本）
let _amapPromise: Promise<any> | null = null;
function loadAmap(): Promise<any> {
  if (_amapPromise) return _amapPromise;
  _amapPromise = import('@amap/amap-jsapi-loader').then(({ default: AMapLoader }) => {
    const secKey = import.meta.env.VITE_AMAP_SECURITY_KEY || '';
    if (secKey) (window as any)._AMapSecurityConfig = { securityJsCode: secKey };
    return AMapLoader.load({
      key:     import.meta.env.VITE_AMAP_KEY || '',
      version: '2.0',
      plugins: ['AMap.Geocoder', 'AMap.Polyline', 'AMap.Marker'],
    });
  });
  return _amapPromise;
}

// ── 地图组件 ──────────────────────────────────────────────────────────────────
interface LogisticsMapProps {
  traces: FulfillmentVo['traces'];
  deliveryAddr: string;
}
function LogisticsMap({ traces, deliveryAddr }: LogisticsMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef       = useRef<any>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    if (!traces.length && !deliveryAddr) return;

    let destroyed = false;
    const markers: any[] = [];
    let polyline: any = null;

    loadAmap().then(async (AMap) => {
      if (destroyed || !containerRef.current) return;

      const map = new AMap.Map(containerRef.current, {
        zoom: 5, center: [108.9402, 34.3416], mapStyle: 'amap://styles/light',
      });
      mapRef.current = map;

      const geocoder = new AMap.Geocoder({ radius: 1000 });

      type Coord = { lng: number; lat: number; isLatest?: boolean; isDest?: boolean };
      const coords: Coord[] = [];

      // 轨迹节点：升序（老→新）
      const ordered = [...(traces || [])].reverse();
      for (const tr of ordered) {
        if ((tr as any).lat && (tr as any).lng) {
          coords.push({ lng: (tr as any).lng, lat: (tr as any).lat });
        } else if (tr.location?.trim()) {
          await new Promise<void>(resolve => {
            geocoder.getLocation(tr.location, (_: any, res: any) => {
              const loc = res?.geocodes?.[0]?.location;
              if (loc) coords.push({ lng: loc.lng, lat: loc.lat });
              resolve();
            });
          });
        }
      }
      if (destroyed) { map.destroy(); return; }

      // 标记最新位置
      if (coords.length) coords[coords.length - 1].isLatest = true;

      // 收货地址终点
      let destCoord: Coord | null = null;
      if (deliveryAddr) {
        await new Promise<void>(resolve => {
          geocoder.getLocation(deliveryAddr, (_: any, res: any) => {
            const loc = res?.geocodes?.[0]?.location;
            if (loc) destCoord = { lng: loc.lng, lat: loc.lat, isDest: true };
            resolve();
          });
        });
      }
      if (destroyed) { map.destroy(); return; }

      // 绘制路线
      const path: [number, number][] = coords.map(c => [c.lng, c.lat]);
      if (path.length >= 2) {
        polyline = new AMap.Polyline({
          path,
          strokeColor: '#FF6B00',
          strokeWeight: 3,
          strokeOpacity: 0.9,
          lineJoin: 'round',
          lineCap: 'round',
          map,
        });
      }

      // 轨迹节点标记
      for (const c of coords) {
        const el = document.createElement('div');
        if (c.isLatest) {
          el.style.cssText = 'width:14px;height:14px;background:#FF6B00;border:2px solid white;border-radius:50%;box-shadow:0 0 0 4px rgba(255,107,0,0.25);';
        } else {
          el.style.cssText = 'width:9px;height:9px;background:#ccc;border:2px solid white;border-radius:50%;';
        }
        const m = new AMap.Marker({ position: [c.lng, c.lat], map, content: el, offset: new AMap.Pixel(-7, -7) });
        markers.push(m);
      }

      // 收货地址标记（红色）
      if (destCoord) {
        const d = destCoord as Coord;
        const destEl = document.createElement('div');
        destEl.innerHTML = `
          <div style="display:flex;flex-direction:column;align-items:center;">
            <div style="width:24px;height:24px;background:#FF4D4F;border:2px solid white;border-radius:50%;box-shadow:0 2px 6px rgba(255,77,79,0.4);display:flex;align-items:center;justify-content:center;">
              <i class="ri-map-pin-fill" style="color:white;font-size:12px;"></i>
            </div>
            <div style="font-size:9px;color:#FF4D4F;font-weight:600;background:white;padding:1px 4px;border-radius:3px;box-shadow:0 1px 3px rgba(0,0,0,0.15);margin-top:2px;white-space:nowrap;">收货地址</div>
          </div>`;
        const dm = new AMap.Marker({ position: [d.lng, d.lat], map, content: destEl, offset: new AMap.Pixel(-12, -30) });
        markers.push(dm);
      }

      if (markers.length) map.setFitView(markers);
    }).catch(() => {});

    return () => {
      destroyed = true;
      markers.forEach(m => mapRef.current?.remove(m));
      if (polyline) mapRef.current?.remove(polyline);
      mapRef.current?.destroy();
      mapRef.current = null;
    };
  }, [traces, deliveryAddr]);

  return (
    <div
      ref={containerRef}
      className="w-full rounded-xl overflow-hidden"
      style={{ height: 220 }}
    />
  );
}

// ── 主页面 ────────────────────────────────────────────────────────────────────
export default function LogisticsPage() {
  const navigate = useNavigate();
  const { orderId } = useParams<{ orderId: string }>();
  const [detail, setDetail]       = useState<FulfillmentVo | null>(null);
  const [order,  setOrder]        = useState<OrderVo | null>(null);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    if (!orderId) { setLoading(false); return; }
    Promise.all([
      fulfillmentApi.byOrder(orderId).catch(() => null),
      orderApi.detail(orderId).catch(() => null),
    ]).then(([f, o]) => {
      setDetail(f);
      setOrder(o);
    }).finally(() => setLoading(false));
  }, [orderId]);

  const traces = useMemo(() => detail?.traces || [], [detail]);
  const latestTrace  = traces[0];
  const latestStatus = latestTrace?.status || detail?.status || 'Shipped';
  const deliveryAddr = useMemo(() => parseAddress(order?.addressSnapshot), [order]);

  const showToast = (msg: string) => {
    const el = document.createElement('div');
    el.className = 'fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gray-800/90 text-white px-6 py-3 rounded-lg text-sm z-[200]';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1800);
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-[#F7F8FA] flex flex-col">
        <SubPageNavbar title="物流详情" />
        <div className="flex-1 flex items-center justify-center">
          <i className="ri-loader-4-line text-[40px] text-[#FF6B00] animate-spin"></i>
        </div>
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="fixed inset-0 bg-[#F7F8FA] flex flex-col">
        <SubPageNavbar title="物流详情" />
        <div className="flex-1 flex flex-col items-center justify-center">
          <i className="ri-file-unknow-line text-[64px] text-gray-200 mb-4"></i>
          <p className="text-sm text-gray-400">暂无物流信息</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-[#F7F8FA] flex flex-col">
      <SubPageNavbar title="物流详情" />

      <div
        className="flex-1 overflow-y-auto scrollbar-hide"
        style={{ paddingTop: '52px', paddingBottom: '24px', WebkitOverflowScrolling: 'touch' }}
      >
        {/* ── 状态头部 ── */}
        <div className="relative w-full h-[200px] bg-white overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[#FFF7F0] to-[#FFF0E6]" />
          <div className="absolute inset-0 flex flex-col items-center justify-center px-6">
            <div className="relative w-14 h-14 mb-3">
              <div className="absolute inset-0 rounded-full bg-[#FF6B00] opacity-20 animate-ping" />
              <div className="absolute inset-0 rounded-full bg-white shadow-xl flex items-center justify-center">
                <i
                  className={`${statusIconMap[latestStatus]?.icon || 'ri-truck-fill'} text-[26px]`}
                  style={{ color: statusIconMap[latestStatus]?.color || '#FF6B00' }}
                />
              </div>
            </div>
            <div className="bg-[#FF6B00] px-3 py-1 rounded-full shadow-md mb-2">
              <span className="text-[12px] font-semibold text-white">{getStatusText(latestStatus)}</span>
            </div>
            <p className="text-[12px] text-[#666] text-center line-clamp-2">{latestTrace?.content || '物流信息已生成，请留意后续轨迹更新'}</p>
          </div>
        </div>

        {/* ── 地图轨迹 ── */}
        {(traces.some(t => t.location || (t as any).lat) || deliveryAddr) && (
          <div className="mx-4 mt-3">
            <LogisticsMap traces={traces} deliveryAddr={deliveryAddr} />
          </div>
        )}

        {/* ── 快递信息 ── */}
        <div className="mx-4 mt-3 bg-white rounded-xl overflow-hidden">
          <div className="px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#FF6B00]/8 flex items-center justify-center flex-shrink-0">
                <i className="ri-truck-line text-lg text-[#FF6B00]" />
              </div>
              <div>
                <div className="text-sm font-semibold text-[#1A1A1A]">{detail.carrierName || '物流公司'}</div>
                <div className="mt-1 flex items-center gap-1.5">
                  <span className="text-xs text-[#999]">{detail.trackingNo || '暂无运单号'}</span>
                  {detail.trackingNo && (
                    <button onClick={() => { navigator.clipboard.writeText(detail.trackingNo!); showToast('运单号已复制'); }} className="w-4 h-4 flex items-center justify-center">
                      <i className="ri-file-copy-line text-xs text-[#FF6B00]" />
                    </button>
                  )}
                </div>
              </div>
            </div>
            <button onClick={() => navigate('/service')} className="px-3 h-8 rounded-full bg-[#FFF3E8] text-[12px] font-medium text-[#FF6B00] active:opacity-80">
              联系客服
            </button>
          </div>
        </div>

        {/* ── 物流轨迹时间轴 ── */}
        <div className="mx-4 mt-3 bg-white rounded-xl overflow-hidden">
          <div className="px-4 pt-4 pb-3">
            <div className="flex items-center gap-2 mb-3">
              <i className="ri-time-line text-base text-[#FF6B00]" />
              <span className="text-sm font-semibold text-[#1A1A1A]">物流轨迹</span>
            </div>

            {traces.length > 0 ? (
              traces.map((node, idx) => {
                const isFirst = idx === 0;
                const isLast  = idx === traces.length - 1;
                const iconCfg = statusIconMap[node.status || ''] || { icon: 'ri-circle-fill', color: '#D9D9D9' };
                const dt = formatDateTime(node.traceTime);
                return (
                  <div key={String(node.id)} className="flex gap-3">
                    <div className="flex flex-col items-center flex-shrink-0 w-7">
                      {idx > 0
                        ? <div className="w-[1.5px] flex-1 bg-[#E8E8E8]" style={{ minHeight: '4px' }} />
                        : <div className="flex-1" />}
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${isFirst ? 'shadow-sm' : ''}`}
                        style={{ backgroundColor: isFirst ? `${iconCfg.color}15` : '#F7F8FA' }}
                      >
                        <i
                          className={`${isFirst ? iconCfg.icon : 'ri-circle-fill'} ${isFirst ? 'text-sm' : 'text-[6px]'}`}
                          style={{ color: isFirst ? iconCfg.color : '#D0D0D0' }}
                        />
                      </div>
                      {!isLast
                        ? <div className="w-[1.5px] flex-1 bg-[#E8E8E8]" style={{ minHeight: '8px' }} />
                        : <div className="flex-1" />}
                    </div>

                    <div className={`flex-1 min-w-0 ${isLast ? 'pb-0' : 'pb-5'} pt-0.5`}>
                      <p className={`text-xs leading-relaxed mb-1 ${isFirst ? 'text-[#1A1A1A] font-medium' : 'text-[#999]'}`}>
                        {node.location ? `${node.location} · ${node.content}` : node.content}
                      </p>
                      <span className={`text-[11px] ${isFirst ? 'text-[#999]' : 'text-[#C8C8C8]'}`}>
                        {dt.date} {dt.time}
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-8 text-center text-sm text-[#999]">暂无物流轨迹</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

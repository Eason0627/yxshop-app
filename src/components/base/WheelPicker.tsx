/**
 * WheelPicker — iOS/Android-style drum-roll date picker
 *
 * Design reference: Vant / Ant Design Mobile picker
 * Technique: CSS scroll-snap-type:y mandatory + JS debounced read
 */
import { useEffect, useRef, useState, useCallback } from 'react';

const ITEM_H = 44;               // px — height of each item row
const VISIBLE = 5;               // number of visible rows (must be odd)
const PAD = ITEM_H * Math.floor(VISIBLE / 2); // top/bottom padding

// ── Dark mode: inject fade-colour CSS var once ───────────────────────────────
let _darkStyleInjected = false;
function ensureDarkFadeStyle() {
  if (_darkStyleInjected || typeof document === 'undefined') return;
  _darkStyleInjected = true;
  const s = document.createElement('style');
  s.textContent = `
    html.dark .wheel-fade-container .wheel-fade-top {
      background: linear-gradient(to bottom, rgba(28,28,30,0.97) 0%, transparent 100%) !important;
    }
    html.dark .wheel-fade-container .wheel-fade-bottom {
      background: linear-gradient(to top, rgba(28,28,30,0.97) 0%, transparent 100%) !important;
    }
    html.dark .wheel-col-item { color: #6E6E70; }
    html.dark .wheel-col-item.selected { color: #FF6B00; }
  `;
  document.head.appendChild(s);
}

// ────────────────────────────────────────────────────────────────────────────
interface WheelColumnProps {
  items: number[];
  value: number;
  onChange: (v: number) => void;
  /** Unit label shown above the wheel, e.g. 年/月/日 */
  label?: string;
  /** Custom item formatter, default pads to 2 digits */
  format?: (v: number) => string;
}

export function WheelColumn({ items, value, onChange, label, format }: WheelColumnProps) {
  const scrollRef  = useRef<HTMLDivElement>(null);
  const snapTimer  = useRef<ReturnType<typeof setTimeout>>();
  const isScrubbing = useRef(false); // true while user is actively scrolling

  // ── Sync scroll position when value/items change ─────────────────
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const idx = items.indexOf(value);
    if (idx < 0) return;
    const target = idx * ITEM_H;
    if (Math.abs(el.scrollTop - target) < 2) return; // already there
    // Instant (no animation) so it doesn't fight user gestures
    el.scrollTop = target;
  }, [items, value]);

  // ── Handle scroll: debounce, snap, notify parent ─────────────────
  const onScroll = useCallback(() => {
    isScrubbing.current = true;
    clearTimeout(snapTimer.current);
    snapTimer.current = setTimeout(() => {
      isScrubbing.current = false;
      const el = scrollRef.current;
      if (!el) return;
      const idx = Math.max(0, Math.min(Math.round(el.scrollTop / ITEM_H), items.length - 1));
      // Hard-snap to grid (no smooth so it's instant)
      el.scrollTop = idx * ITEM_H;
      if (items[idx] !== undefined && items[idx] !== value) {
        onChange(items[idx]);
      }
    }, 80);
  }, [items, value, onChange]);

  const fmt = format ?? ((v: number) => String(v).padStart(2, '0'));

  return (
    <div className="flex-1 flex flex-col items-center select-none">
      {label && (
        <span className="text-[11px] text-[#999] mb-1 tracking-wide">{label}</span>
      )}

      <div className="relative w-full overflow-hidden" style={{ height: ITEM_H * VISIBLE }}>
        {/* ── Selection band ── */}
        <div
          className="absolute inset-x-2 z-20 pointer-events-none rounded-xl"
          style={{
            top: PAD,
            height: ITEM_H,
            background: 'rgba(255,107,0,0.07)',
            borderTop: '1.5px solid rgba(255,107,0,0.22)',
            borderBottom: '1.5px solid rgba(255,107,0,0.22)',
          }}
        />

        {/* ── Top fade ── */}
        <div
          className="wheel-fade-top absolute inset-x-0 top-0 z-10 pointer-events-none"
          style={{
            height: PAD,
            background: 'linear-gradient(to bottom, rgba(255,255,255,0.97) 0%, transparent 100%)',
          }}
        />

        {/* ── Bottom fade ── */}
        <div
          className="wheel-fade-bottom absolute inset-x-0 bottom-0 z-10 pointer-events-none"
          style={{
            height: PAD,
            background: 'linear-gradient(to top, rgba(255,255,255,0.97) 0%, transparent 100%)',
          }}
        />

        {/* ── Scrollable list ── */}
        <div
          ref={scrollRef}
          className="scrollbar-hide w-full h-full overflow-y-scroll"
          style={{ scrollSnapType: 'y mandatory', WebkitOverflowScrolling: 'touch' }}
          onScroll={onScroll}
        >
          {/* Top spacer */}
          <div style={{ height: PAD }} aria-hidden="true" />

          {items.map((item) => {
            const sel = item === value;
            return (
              <div
                key={item}
                className={`wheel-col-item flex items-center justify-center transition-all duration-100${sel ? ' selected' : ''}`}
                style={{
                  height: ITEM_H,
                  scrollSnapAlign: 'center',
                  fontSize: sel ? 17 : 14,
                  fontWeight: sel ? 600 : 400,
                  color: sel ? '#FF6B00' : '#BDBDBD',
                }}
              >
                {fmt(item)}
              </div>
            );
          })}

          {/* Bottom spacer */}
          <div style={{ height: PAD }} aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────────
interface DateWheelPickerProps {
  value: string;            // "YYYY-MM-DD" or ""
  onConfirm: (v: string) => void;
  onCancel: () => void;
  title?: string;
  yearLabel?: string;
  monthLabel?: string;
  dayLabel?: string;
  confirmText?: string;
  cancelText?: string;
}

/**
 * Bottom-sheet date picker with three drum-roll columns (year / month / day).
 */
export function DateWheelPicker({
  value,
  onConfirm,
  onCancel,
  title = '修改生日',
  yearLabel = '年',
  monthLabel = '月',
  dayLabel = '日',
  confirmText = '保存',
  cancelText = '取消',
}: DateWheelPickerProps) {
  useEffect(() => { ensureDarkFadeStyle(); }, []);

  // Parse incoming value
  const initialDate = value ? new Date(value + 'T00:00:00') : new Date();
  const initY = initialDate.getFullYear();
  const initM = initialDate.getMonth() + 1;
  const initD = initialDate.getDate();

  const [selYear,  setSelYear]  = useState(initY);
  const [selMonth, setSelMonth] = useState(initM);
  const [selDay,   setSelDay]   = useState(initD);

  // Refs so the confirm handler always reads the latest value
  // (avoids stale closure if user taps confirm very fast after scroll)
  const refYear  = useRef(initY);
  const refMonth = useRef(initM);
  const refDay   = useRef(initD);

  // ── Build column arrays ──────────────────────────────────────────
  const maxYear = new Date().getFullYear();
  const minYear = maxYear - 100;
  const years  = Array.from({ length: maxYear - minYear + 1 }, (_, i) => maxYear - i);
  const months = Array.from({ length: 12 }, (_, i) => i + 1);

  const daysInMonth = (y: number, m: number) => new Date(y, m, 0).getDate();
  const days = Array.from({ length: daysInMonth(selYear, selMonth) }, (_, i) => i + 1);

  // ── Change handlers ──────────────────────────────────────────────
  const handleYearChange = useCallback((y: number) => {
    refYear.current = y;
    setSelYear(y);
    // Clamp day if the new year+month has fewer days
    const maxD = daysInMonth(y, refMonth.current);
    if (refDay.current > maxD) {
      refDay.current = maxD;
      setSelDay(maxD);
    }
  }, []);

  const handleMonthChange = useCallback((m: number) => {
    refMonth.current = m;
    setSelMonth(m);
    const maxD = daysInMonth(refYear.current, m);
    if (refDay.current > maxD) {
      refDay.current = maxD;
      setSelDay(maxD);
    }
  }, []);

  const handleDayChange = useCallback((d: number) => {
    refDay.current = d;
    setSelDay(d);
  }, []);

  const handleConfirm = () => {
    const y = refYear.current;
    const m = String(refMonth.current).padStart(2, '0');
    const d = String(refDay.current).padStart(2, '0');
    onConfirm(`${y}-${m}-${d}`);
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 z-50 flex items-end"
      onClick={onCancel}
    >
      <div
        className="bg-white w-full rounded-t-3xl animate-slide-up"
        style={{ paddingBottom: 'max(20px, env(safe-area-inset-bottom, 20px))' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Drag handle */}
        <div className="w-10 h-1 bg-[#E8E8E8] rounded-full mx-auto mt-3" />

        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-3 pb-2">
          <button
            className="text-[14px] text-[#999] py-1 px-2 active:opacity-50"
            onClick={onCancel}
          >
            {cancelText}
          </button>
          <span className="text-[15px] font-semibold text-[#1A1A1A]">{title}</span>
          <button
            className="text-[14px] font-semibold text-[#FF6B00] py-1 px-2 active:opacity-50"
            onClick={handleConfirm}
          >
            {confirmText}
          </button>
        </div>

        {/* Three wheel columns */}
        <div className="wheel-fade-container flex items-start gap-0 px-3 pb-3">
          <WheelColumn
            items={years}
            value={selYear}
            onChange={handleYearChange}
            label={yearLabel}
            format={v => String(v)}
          />
          <WheelColumn
            items={months}
            value={selMonth}
            onChange={handleMonthChange}
            label={monthLabel}
          />
          <WheelColumn
            items={days}
            value={selDay}
            onChange={handleDayChange}
            label={dayLabel}
          />
        </div>
      </div>
    </div>
  );
}

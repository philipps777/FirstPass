import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import type { Level } from '../content';

const LEVEL_STYLE: Record<Level, string> = { Junior: 'text-good border-good/50', Middle: 'text-warn border-warn/50', Senior: 'text-bad border-bad/50' };
export const LevelBadge = ({ level }: { level: Level }) => (
  <span className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${LEVEL_STYLE[level]}`}>{level}</span>
);

export function Bar({ value, max, label, className = 'bg-good-fill' }: { value: number; max: number; label: string; className?: string }) {
  const pct = max ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} className="h-2 w-full overflow-hidden rounded-full bg-raised">
      <div className={`h-full rounded-full transition-all ${className}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Segmented<T extends string>({ label, options, value, onChange }: { label: string; options: { id: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-xl border border-line bg-bg p-1">
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={o.id === value} onClick={() => onChange(o.id)}
          className={`min-h-9 rounded-lg px-3 text-sm font-semibold transition-colors ${o.id === value ? 'bg-accent-fill text-white' : 'text-muted hover:text-ink'}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  return (
    <dialog ref={ref} aria-label={title} onClose={onClose} onClick={(e) => e.target === ref.current && ref.current?.close()}
      className="w-[min(32rem,calc(100vw-2rem))] rounded-2xl border border-line bg-panel p-0 text-ink backdrop:bg-black/60">
      <div className="p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">{title}</h2>
          <button type="button" className="btn px-2.5" aria-label="Закрыть" onClick={() => ref.current?.close()}><X className="h-4 w-4" /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

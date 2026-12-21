import { ArrowDown, ArrowRight, RotateCw } from 'lucide-react';
import type { Visual } from '../content';
import { StaticDiagram } from './StaticDiagram';
import { LiveDemo } from './live';

const split = (s: string) => {
  const i = s.indexOf('|');
  return i < 0 ? [s, ''] : [s.slice(0, i), s.slice(i + 1)];
};

function Flow({ steps, loop }: { steps: string[]; loop?: boolean }) {
  return (
    <div>
      <ol className="flex flex-col gap-2 md:flex-row md:flex-wrap md:items-stretch">
        {steps.map((step, i) => {
          const [title, note] = split(step);
          return (
            <li key={i} className="flex flex-col items-center gap-2 md:min-w-[8.5rem] md:flex-1 md:flex-row">
              <div className="h-full w-full rounded-xl border border-line bg-bg p-3">
                <span className="text-xs font-semibold text-accent">{i + 1}</span>
                <p className="break-words font-semibold leading-snug">{title}</p>
                {note && <p className="mt-1 text-sm leading-snug text-muted">{note}</p>}
              </div>
              {i < steps.length - 1 && (
                <>
                  <ArrowDown aria-hidden className="h-4 w-4 shrink-0 text-accent md:hidden" />
                  <ArrowRight aria-hidden className="hidden h-4 w-4 shrink-0 text-accent md:block" />
                </>
              )}
            </li>
          );
        })}
      </ol>
      {loop && (
        <p className="mt-3 flex items-center gap-2 text-sm text-muted">
          <RotateCw aria-hidden className="h-4 w-4 text-accent" /> Затем всё повторяется с первого шага
        </p>
      )}
    </div>
  );
}

function Compare({ head, rows }: { head: string[]; rows: string[] }) {
  return (
    <div tabIndex={0} role="region" aria-label="Таблица сравнения" className="overflow-x-auto rounded-xl border border-line">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="bg-raised">
          <tr>{head.map((h, i) => <th key={i} scope="col" className="px-3 py-2.5 font-semibold">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const [first, ...rest] = row.split('|');
            return (
              <tr key={row} className="border-t border-line">
                <th scope="row" className="px-3 py-2.5 align-top font-medium text-accent">{first}</th>
                {rest.map((c, i) => <td key={i} className="px-3 py-2.5 align-top">{c}</td>)}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Layers({ items }: { items: string[] }) {
  const [head, ...rest] = items;
  const [title, note] = split(head);
  return (
    <div className="rounded-xl border border-accent/50 bg-accent/5 p-3">
      <p className="mb-2 text-sm"><b>{title}</b>{note && <span className="text-muted"> · {note}</span>}</p>
      {rest.length > 0 && <Layers items={rest} />}
    </div>
  );
}

function Tree({ nodes }: { nodes: string[] }) {
  return (
    <ul className="space-y-1.5 overflow-x-auto rounded-xl border border-line bg-bg p-4 text-sm">
      {nodes.map((n, i) => {
        const depth = (n.length - n.trimStart().length) / 2;
        const [title, note] = split(n.trim());
        return (
          <li key={i} style={{ marginLeft: `${depth * 1.25}rem` }} className={depth ? 'border-l-2 border-accent/40 pl-3' : ''}>
            <b className="font-mono font-semibold">{title}</b>
            {note && <span className="text-muted"> · {note}</span>}
          </li>
        );
      })}
    </ul>
  );
}

export function VisualBlock({ visual }: { visual: Visual }) {
  switch (visual.visualType) {
    case 'flow': return <Flow steps={visual.steps} loop={visual.loop} />;
    case 'compare': return <Compare head={visual.head} rows={visual.rows} />;
    case 'layers': return <Layers items={visual.layers} />;
    case 'tree': return <Tree nodes={visual.nodes} />;
    case 'svg': return <StaticDiagram type={visual.name} />;
    case 'live': return <LiveDemo name={visual.name} />;
  }
}

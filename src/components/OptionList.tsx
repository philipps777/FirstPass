import { Check, X } from 'lucide-react';
import type { Option } from '../lib/util';

interface Props { options: Option[]; selected: number | null; revealed: boolean; onSelect: (i: number) => void }

export function OptionList({ options, selected, revealed, onSelect }: Props) {
  return (
    <ol className="space-y-2.5">
      {options.map((o, i) => {
        const chosen = selected === i;
        const tone = revealed
          ? o.correct ? 'border-good bg-good/10' : chosen ? 'border-bad bg-bad/10' : 'border-line opacity-60'
          : chosen ? 'border-accent bg-accent/10' : 'border-line hover:border-accent';
        return (
          <li key={o.text}>
            {/* aria-disabled вместо disabled: иначе фокус теряется и клавиатура перестаёт работать */}
            <button type="button" aria-disabled={revealed} aria-pressed={chosen} onClick={() => !revealed && onSelect(i)}
              className={`flex w-full items-start gap-3 rounded-xl border bg-bg p-3.5 text-left leading-snug transition-colors ${tone} ${revealed ? 'cursor-default' : ''}`}>
              <span aria-hidden className={`grid h-6 w-6 shrink-0 place-items-center rounded-md text-xs font-bold ${revealed && o.correct ? 'bg-good-fill text-white' : 'bg-raised text-muted'}`}>
                {revealed && o.correct ? <Check className="h-4 w-4" /> : revealed && chosen ? <X className="h-4 w-4 text-bad" /> : i + 1}
              </span>
              <span className="min-w-0 break-words">
                {o.text}
                {revealed && o.correct && <span className="sr-only"> (верный ответ)</span>}
                {revealed && chosen && o.why && <span className="mt-1.5 block text-sm text-bad">{o.why}</span>}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

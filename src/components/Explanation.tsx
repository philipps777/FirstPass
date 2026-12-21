import { ExternalLink, MessageCircle, TriangleAlert } from 'lucide-react';
import type { Question } from '../content';
import { Code } from './Code';
import { VisualBlock } from './VisualBlock';

const SITES: [string, string][] = [
  ['developer.mozilla.org/ru', 'MDN, на русском'], ['developer.mozilla.org', 'MDN, на английском'], ['ru.react.dev', 'React, на русском'],
  ['docs.docker.com', 'Docker Docs'], ['docs.aws.amazon.com', 'AWS Docs'], ['dev.mysql.com', 'MySQL Manual'], ['redux.js.org', 'Redux'],
  ['typescriptlang.org', 'TypeScript Handbook'], ['owasp.org', 'OWASP'], ['web.dev', 'web.dev'], ['tanstack.com', 'TanStack'],
];
const siteName = (url: string) => SITES.find(([host]) => url.includes(host))?.[1] ?? new URL(url).hostname;
const pageName = (url: string) => {
  const last = decodeURIComponent(new URL(url).hash.slice(1) || new URL(url).pathname.split('/').filter(Boolean).pop() || '');
  return last.replace(/\.html$/, '').replace(/[-_]/g, ' ');
};

export function Explanation({ q, showWrong = true }: { q: Question; showWrong?: boolean }) {
  return (
    <div className="space-y-6">
      <section>
        <h3 className="mb-2 font-bold">Полный ответ</h3>
        <p className="max-w-[70ch] leading-relaxed">{q.answer}</p>
      </section>

      <section>
        <h3 className="mb-2 font-bold">{q.visual.visualType === 'live' ? 'Попробуйте сами' : 'Наглядно'}</h3>
        <VisualBlock visual={q.visual} />
      </section>

      {q.codeExample && (
        <section>
          <h3 className="mb-2 font-bold">Пример</h3>
          <Code>{q.codeExample}</Code>
        </section>
      )}

      <div className="grid gap-3 md:grid-cols-2">
        <section className="rounded-xl border border-good/40 bg-good/5 p-4">
          <h3 className="mb-1.5 flex items-center gap-2 font-bold text-good"><MessageCircle aria-hidden className="h-4 w-4" />Как сказать на собеседовании</h3>
          <p className="leading-relaxed">«{q.interviewPitch}»</p>
        </section>
        <section className="rounded-xl border border-warn/40 bg-warn/5 p-4">
          <h3 className="mb-1.5 flex items-center gap-2 font-bold text-warn"><TriangleAlert aria-hidden className="h-4 w-4" />Частая ошибка</h3>
          <p className="leading-relaxed">{q.commonMistake}</p>
        </section>
      </div>

      {showWrong && (
        <details className="rounded-xl border border-line p-4">
          <summary className="cursor-pointer font-semibold">Почему остальные варианты неверны</summary>
          <ul className="mt-3 space-y-3 text-sm">
            {q.distractors.map((d, i) => <li key={d}><p className="text-muted">{d}</p><p className="mt-0.5">{q.whyWrong[i]}</p></li>)}
          </ul>
        </details>
      )}

      <section>
        <h3 className="mb-2 font-bold">Официальная документация</h3>
        <ul className="flex flex-wrap gap-2">
          {q.docsUrl.map((u) => (
            <li key={u}>
              <a href={u} target="_blank" rel="noopener noreferrer" className="chip text-accent">
                {siteName(u)}: {pageName(u)}<ExternalLink aria-hidden className="h-3.5 w-3.5" /><span className="sr-only">, откроется в новой вкладке</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

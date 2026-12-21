import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Timer } from 'lucide-react';
import { CATEGORIES, QUESTIONS, categoryLabel, type CategoryId, type Question } from '../content';
import { useStore } from '../lib/store';
import { LEVELS, isTyping, makeOptions, plural, shuffle, type Option, type TrainPreset } from '../lib/util';
import { Explanation } from '../components/Explanation';
import { OptionList } from '../components/OptionList';
import { Bar, LevelBadge, Segmented } from '../components/ui';

type Format = 'quiz' | 'oral';
interface Item { q: Question; options: Option[] }
/** score: 0 — не знал, 0.5 — частично, 1 — верно. */
interface Answer { q: Question; score: number; picked?: Option }
const SECONDS: Record<Format, number> = { quiz: 60, oral: 120 };

/** Берём темы по очереди, чтобы большая тема не вытеснила маленькие. */
function pickQuestions(cats: CategoryId[], levels: string[], count: number): Item[] {
  const pools = shuffle(cats).map((c) => shuffle(QUESTIONS.filter((q) => q.category === c && levels.includes(q.level))));
  const picked: Question[] = [];
  while (picked.length < count && pools.some((p) => p.length)) for (const p of pools) if (p.length && picked.length < count) picked.push(p.pop()!);
  return picked.map((q) => ({ q, options: makeOptions(q) }));
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function Round({ item, format, onDone }: { item: Item; format: Format; onDone: (a: Answer) => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const [left, setLeft] = useState(SECONDS[format]);
  const heading = useRef<HTMLHeadingElement>(null);
  const { q, options } = item;
  const running = format === 'quiz' || !open;

  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, []);
  const submit = useCallback(() => {
    const o = picked === null ? undefined : options[picked];
    onDone({ q, score: o?.correct ? 1 : 0, picked: o });
  }, [picked, options, q, onDone]);

  useEffect(() => {
    if (!running) return;
    if (left <= 0) { if (format === 'quiz') submit(); else setOpen(true); return; }
    const t = window.setTimeout(() => setLeft((v) => v - 1), 1000);
    return () => window.clearTimeout(t);
  }, [left, running, format, submit]);

  useEffect(() => {
    if (format !== 'quiz') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target) || !['1', '2', '3', '4'].includes(e.key)) return;
      e.preventDefault();
      setPicked(Number(e.key) - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [format]);

  return (
    <article className="card rise p-5 sm:p-7">
      <div className="mb-3 flex items-center gap-2 text-sm text-muted">
        <span>{categoryLabel(q.category)}</span><LevelBadge level={q.level} />
        {running && <span className={`ml-auto flex items-center gap-1.5 font-semibold tabular-nums ${left <= 10 ? 'text-bad' : 'text-ink'}`}><Timer aria-hidden className="h-4 w-4" />{clock(left)}</span>}
      </div>
      <h1 ref={heading} tabIndex={-1} className="max-w-[46ch] text-xl font-bold leading-snug outline-none sm:text-2xl">{q.question}</h1>
      {format === 'quiz' ? (
        <>
          <div className="mt-5"><OptionList options={options} selected={picked} revealed={false} onSelect={setPicked} /></div>
          <button type="button" className="btn btn-primary mt-5" onClick={submit}>{picked === null ? 'Не знаю, дальше' : 'Ответить'}<ArrowRight aria-hidden className="h-4 w-4" /></button>
        </>
      ) : !open ? (
        <div className="mt-6">
          <p className="mb-4 text-muted">Отвечайте вслух. Определение, пример из практики, подводный камень.</p>
          <button type="button" className="btn btn-primary" onClick={() => setOpen(true)}>Я ответил(а), показать эталон</button>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          <div className="rounded-xl border border-line bg-bg p-4"><p className="text-lg font-semibold leading-snug">{q.correct}</p><p className="mt-2 leading-relaxed text-muted">{q.answer}</p></div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-sm text-muted">Оцените себя честно:</span>
            {([[0, 'Не знал(а)'], [0.5, 'Частично'], [1, 'Уверенно']] as const).map(([score, label]) => (
              <button key={score} type="button" className={`btn ${score === 1 ? 'btn-good' : ''}`} onClick={() => onDone({ q, score })}>{label}</button>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}

function Report({ answers, format, onTrain, onAgain }: { answers: Answer[]; format: Format; onTrain: (p: TrainPreset) => void; onAgain: () => void }) {
  const total = answers.length;
  const score = answers.reduce((s, a) => s + a.score, 0);
  const pct = Math.round((score / total) * 100);
  const missed = answers.filter((a) => a.score < 1);
  const cats = CATEGORIES.map((c) => {
    const own = answers.filter((a) => a.q.category === c.id);
    return { ...c, total: own.length, score: own.reduce((s, a) => s + a.score, 0) };
  }).filter((c) => c.total).sort((a, b) => a.score / a.total - b.score / b.total);
  const verdict = pct >= 85 ? 'Уверенный результат. Можно поднимать уровень вопросов.' : pct >= 60 ? 'Хорошая основа. Разберите ошибки, и результат заметно вырастет.' : 'Пока рано на собеседование. Начните с тем, где меньше всего баллов.';
  return (
    <div className="space-y-6">
      <section className="card rise p-6 sm:p-8">
        <h1 className="text-2xl font-bold">Отчёт о собеседовании</h1>
        <p className="mt-4 text-5xl font-bold tabular-nums">{pct}%</p>
        <p className="mt-2">Баллы: {score} из {total}. {verdict}</p>
        <div className="mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2">
          {cats.map((c) => (
            <div key={c.id}>
              <p className="mb-1 flex justify-between text-sm"><span>{c.label}</span><span className="tabular-nums text-muted">{c.score} из {c.total}</span></p>
              <Bar value={c.score} max={c.total} label={c.label} className={c.score / c.total >= 0.6 ? 'bg-good-fill' : 'bg-bad'} />
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {missed.length > 0 && <button type="button" className="btn btn-primary" onClick={() => onTrain({ ids: missed.map((a) => a.q.id) })}>Тренировать ошибки ({missed.length})</button>}
          <button type="button" className="btn" onClick={onAgain}>Новое собеседование</button>
        </div>
      </section>
      <section>
        <h2 className="mb-3 text-xl font-bold">Разбор ответов</h2>
        <ul className="space-y-2">
          {answers.map((a) => (
            <li key={a.q.id}>
              <details className="card p-4">
                <summary className="cursor-pointer">
                  <b className={a.score === 1 ? 'text-good' : a.score ? 'text-warn' : 'text-bad'}>{a.score === 1 ? 'Верно' : a.score ? 'Частично' : 'Ошибка'}</b> · {a.q.question}
                </summary>
                <div className="mt-4 space-y-4">
                  {format === 'quiz' && a.score < 1 && <p><span className="text-muted">Ваш ответ:</span> {a.picked ? a.picked.text : 'нет ответа'}{a.picked?.why && <span className="block text-bad">{a.picked.why}</span>}</p>}
                  <p><span className="text-muted">Верно:</span> {a.q.correct}</p>
                  <Explanation q={a.q} showWrong={false} />
                </div>
              </details>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export function Interview({ onTrain, onRunning }: { onTrain: (p: TrainPreset) => void; onRunning: (v: boolean) => void }) {
  const { answer, addInterview } = useStore();
  const [format, setFormat] = useState<Format>('quiz');
  const [count, setCount] = useState<'5' | '10' | '20'>('10');
  const [cats, setCats] = useState<CategoryId[]>(CATEGORIES.map((c) => c.id));
  const [levels, setLevels] = useState<string[]>(['Junior', 'Middle']);
  const [items, setItems] = useState<Item[]>([]);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [stage, setStage] = useState<'setup' | 'run' | 'report'>('setup');

  useEffect(() => { onRunning(stage === 'run'); return () => onRunning(false); }, [stage, onRunning]);

  const available = QUESTIONS.filter((q) => cats.includes(q.category) && levels.includes(q.level)).length;
  const total = Math.min(available, Number(count));

  const finish = (list: Answer[]) => {
    if (!list.length) { setStage('setup'); return; }
    for (const a of list) answer(a.q.id, a.score === 1);
    const byCategory: Record<string, { score: number; total: number }> = {};
    for (const a of list) {
      const c = (byCategory[a.q.category] ??= { score: 0, total: 0 });
      c.score += a.score;
      c.total += 1;
    }
    addInterview({ at: Date.now(), format, total: list.length, score: list.reduce((s, a) => s + a.score, 0), byCategory });
    setStage('report');
    window.scrollTo({ top: 0 });
  };

  if (stage === 'run') {
    const item = items[answers.length];
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <p className="font-semibold">Вопрос {answers.length + 1} из {items.length}</p>
          <button type="button" className="btn" onClick={() => finish(answers)}>Завершить досрочно</button>
        </div>
        <Bar value={answers.length} max={items.length} label="Пройдено вопросов" className="bg-accent-fill" />
        <Round key={item.q.id} item={item} format={format} onDone={(a) => {
          const list = [...answers, a];
          setAnswers(list);
          if (list.length === items.length) finish(list);
        }} />
      </div>
    );
  }
  if (stage === 'report') return <Report answers={answers} format={format} onTrain={onTrain} onAgain={() => setStage('setup')} />;

  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  return (
    <section className="card space-y-6 p-5 sm:p-7">
      <div>
        <h1 className="text-2xl font-bold">Собеседование</h1>
        <p className="mt-1 max-w-[65ch] text-muted">Как на настоящем: вопросы из разных тем, время ограничено, правильные ответы видны только в отчёте.</p>
      </div>
      <div><h2 className="mb-2 font-semibold">Формат</h2>
        <Segmented label="Формат" value={format} onChange={setFormat} options={[{ id: 'quiz', label: 'С вариантами' }, { id: 'oral', label: 'Устно' }]} />
        <p className="mt-2 text-sm text-muted">{format === 'quiz' ? '60 секунд на вопрос, четыре варианта.' : 'До 2 минут на ответ вслух. Затем вы видите эталон и ставите себе оценку.'}</p>
      </div>
      <div><h2 className="mb-2 font-semibold">Сколько вопросов</h2>
        <Segmented label="Сколько вопросов" value={count} onChange={setCount} options={[{ id: '5', label: '5' }, { id: '10', label: '10' }, { id: '20', label: '20' }]} />
      </div>
      <div><h2 className="mb-2 font-semibold">Уровень</h2>
        <div className="flex flex-wrap gap-2">{LEVELS.map((l) => <button key={l} type="button" className="chip" aria-pressed={levels.includes(l)} onClick={() => setLevels(toggle<string>(levels, l))}>{l}</button>)}</div>
      </div>
      <div><h2 className="mb-2 font-semibold">Темы</h2>
        <div className="flex flex-wrap gap-2">{CATEGORIES.map((c) => <button key={c.id} type="button" className="chip" aria-pressed={cats.includes(c.id)} onClick={() => setCats(toggle(cats, c.id))}>{c.label}</button>)}</div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn btn-primary" disabled={!total} onClick={() => { setItems(pickQuestions(cats, levels, total)); setAnswers([]); setStage('run'); window.scrollTo({ top: 0 }); }}>Начать<ArrowRight aria-hidden className="h-4 w-4" /></button>
        <p className="text-sm text-muted">{total ? `Будет ${plural(total, 'вопрос', 'вопроса', 'вопросов')}.` : 'Выберите хотя бы одну тему и уровень, где есть вопросы.'}</p>
      </div>
    </section>
  );
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, Lightbulb, RotateCcw, Search, Shuffle, Timer } from 'lucide-react';
import { CATEGORIES, QUESTIONS, categoryLabel, type LiveName, type Question } from '../content';
import { useStore } from '../lib/store';
import { isDue, isMistake } from '../lib/progress';
import { LEVELS, isTyping, makeOptions, plural, type TrainMode, type TrainPreset, type TrainStatus } from '../lib/util';
import { Explanation } from '../components/Explanation';
import { OptionList } from '../components/OptionList';
import { Bar, LevelBadge, Segmented } from '../components/ui';

const BLITZ_SECONDS = 25;
/** По этим словам ищут темы интерактивных схем, хотя в тексте вопроса их может не быть. */
const LIVE_WORDS: Record<LiveName, string> = { 'event-loop': 'Event Loop', flex: 'Flexbox', 'sql-join': 'JOIN', 'box-sizing': 'Box Model', position: 'position', optimistic: 'Optimistic UI' };
const MODES: { id: TrainMode; label: string }[] = [{ id: 'quiz', label: 'Викторина' }, { id: 'cards', label: 'Карточки' }, { id: 'blitz', label: `Блиц, ${BLITZ_SECONDS} с` }];
const STATUSES: { id: TrainStatus; label: string }[] = [{ id: 'all', label: 'Все вопросы' }, { id: 'due', label: 'Пора повторить' }, { id: 'new', label: 'Новые' }, { id: 'mistakes', label: 'Ошибки' }];

function dueText(due: number) {
  const days = Math.ceil((due - Date.now()) / 86_400_000);
  if (days <= 0) return 'Вопрос вернётся в повторение сегодня.';
  return days === 1 ? 'Повторим завтра.' : `Повторим через ${plural(days, 'день', 'дня', 'дней')}.`;
}

interface CardProps { q: Question; mode: TrainMode; last: boolean; onAnswer: (correct: boolean) => number; onNext: () => void }

function QuestionCard({ q, mode, last, onAnswer, onNext }: CardProps) {
  const { progress } = useStore();
  const [options] = useState(() => makeOptions(q));
  /** null — ещё не ответили, -1 — вышло время. */
  const [selected, setSelected] = useState<number | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [rated, setRated] = useState(false);
  const [hint, setHint] = useState(false);
  const [gained, setGained] = useState(0);
  const [left, setLeft] = useState(BLITZ_SECONDS);
  const nextButton = useRef<HTMLButtonElement>(null);
  const cards = mode === 'cards';
  const answered = cards ? rated : selected !== null;
  const revealed = cards ? flipped : answered;

  const choose = useCallback((i: number) => {
    if (selected !== null) return;
    setSelected(i);
    setGained(onAnswer(i >= 0 && options[i].correct));
  }, [selected, options, onAnswer]);

  const rate = (knew: boolean) => {
    if (rated) return;
    setRated(true);
    setGained(onAnswer(knew));
  };

  useEffect(() => {
    if (mode !== 'blitz' || answered) return;
    if (left <= 0) { choose(-1); return; }
    const t = window.setTimeout(() => setLeft((v) => v - 1), 1000);
    return () => window.clearTimeout(t);
  }, [mode, answered, left, choose]);

  // После ответа фокус уходит на «Дальше»: Enter и Space работают сами, без перехвата.
  useEffect(() => { if (answered) nextButton.current?.focus({ preventScroll: true }); }, [answered]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return;
      if (!cards && !answered && ['1', '2', '3', '4'].includes(e.key)) { e.preventDefault(); choose(Number(e.key) - 1); }
      if (cards && !flipped && e.key === ' ' && document.activeElement === document.body) { e.preventDefault(); setFlipped(true); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cards, answered, flipped, choose]);

  const right = selected !== null && selected >= 0 && options[selected].correct;
  const card = progress.cards[q.id];

  return (
    <article className="card rise p-5 sm:p-7">
      <div className="mb-3 flex flex-wrap items-center gap-2 text-sm text-muted">
        <span>{categoryLabel(q.category)}</span><LevelBadge level={q.level} />
        {mode === 'blitz' && !answered && <span className={`ml-auto flex items-center gap-1.5 font-semibold tabular-nums ${left <= 7 ? 'text-bad' : 'text-ink'}`}><Timer aria-hidden className="h-4 w-4" />{left} с</span>}
      </div>
      {mode === 'blitz' && !answered && <div className="mb-4"><Bar value={left} max={BLITZ_SECONDS} label="Осталось времени" className={left <= 7 ? 'bg-bad' : 'bg-warn'} /></div>}

      <h1 className="max-w-[46ch] text-xl font-bold leading-snug sm:text-2xl">{q.question}</h1>

      {!revealed && (
        <div className="mt-4">
          {hint
            ? <p className="flex items-start gap-2 rounded-xl border border-warn/40 bg-warn/5 p-3"><Lightbulb aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-warn" />{q.hint}</p>
            : <button type="button" className="chip" onClick={() => setHint(true)}><Lightbulb aria-hidden className="h-4 w-4 text-warn" />Подсказка</button>}
        </div>
      )}

      {cards ? (
        !flipped ? (
          <div className="mt-6">
            <p className="mb-4 max-w-[60ch] text-muted">Ответьте вслух, как на собеседовании. Затем сверьтесь с эталоном.</p>
            <button type="button" className="btn btn-primary" onClick={() => setFlipped(true)}>Показать ответ</button>
          </div>
        ) : (
          <div className="mt-6 rounded-xl border border-line bg-bg p-4">
            <p className="text-lg font-semibold leading-snug">{q.correct}</p>
            {!rated && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="mr-1 text-sm text-muted">Ваш ответ совпал?</span>
                <button type="button" className="btn" onClick={() => rate(false)}>Нет, повторить</button>
                <button type="button" className="btn btn-good" onClick={() => rate(true)}>Да, знаю</button>
              </div>
            )}
          </div>
        )
      ) : (
        <div className="mt-5"><OptionList options={options} selected={selected} revealed={answered} onSelect={choose} /></div>
      )}

      {answered && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
          <p role="status">
            {!cards && <b className={right ? 'text-good' : 'text-bad'}>{right ? 'Верно. ' : selected === -1 ? 'Время вышло. ' : 'Пока неверно. '}</b>}
            {gained > 0 && <b className="text-warn">+{gained} XP. </b>}
            {card && <span className="text-muted">{dueText(card.due)}</span>}
          </p>
          <button ref={nextButton} type="button" className="btn btn-primary" onClick={onNext}>{last ? 'Завершить' : 'Дальше'}<ArrowRight aria-hidden className="h-4 w-4" /></button>
        </div>
      )}
      {revealed && <div className="rise mt-6 border-t border-line pt-6"><Explanation q={q} showWrong={!cards} /></div>}
    </article>
  );
}

export function Train({ preset }: { preset: TrainPreset }) {
  const { progress, answer } = useStore();
  const [category, setCategory] = useState(preset.category ?? 'all');
  const [status, setStatus] = useState<TrainStatus>(preset.status ?? 'all');
  const [mode, setMode] = useState<TrainMode>(preset.mode ?? 'quiz');
  const [level, setLevel] = useState('all');
  const [query, setQuery] = useState('');
  const [ids, setIds] = useState(preset.ids);
  const [index, setIndex] = useState(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState({ right: 0, wrong: 0 });
  const [onlyWrong, setOnlyWrong] = useState<string[]>([]);
  const cards = useRef(progress.cards);
  cards.current = progress.cards;

  // Список фиксируем в момент выбора фильтра. Иначе в «Ошибках» вопрос исчезал бы сразу после верного ответа.
  const queue = useMemo(() => {
    const text = query.trim().toLowerCase();
    const now = Date.now();
    return QUESTIONS.filter((q) => {
      if (ids) return ids.includes(q.id);
      const c = cards.current[q.id];
      if (category !== 'all' && q.category !== category) return false;
      if (level !== 'all' && q.level !== level) return false;
      if (status === 'due' && !isDue(c, now)) return false;
      if (status === 'new' && c) return false;
      if (status === 'mistakes' && !isMistake(c)) return false;
      return !text || [q.question, q.answer, q.correct, q.hint, q.interviewPitch, q.commonMistake, q.codeExample, q.visual.visualType === 'live' ? LIVE_WORDS[q.visual.name] : '', categoryLabel(q.category)].join(' ').toLowerCase().includes(text);
    });
    // round перечитывает список по кнопке «Пройти ещё раз»
  }, [category, status, level, query, ids, round]);

  const restart = (nextIds?: string[]) => {
    setIndex(0);
    setScore({ right: 0, wrong: 0 });
    setOnlyWrong([]);
    setIds(nextIds);
    setRound((r) => r + 1);
  };
  const change = (apply: () => void) => { apply(); restart(); };

  const q = queue[index];
  const finished = queue.length > 0 && index >= queue.length;
  const next = useCallback(() => { setIndex((i) => i + 1); window.scrollTo({ top: 0 }); }, []);
  const counts = useMemo(() => {
    const now = Date.now();
    return { due: QUESTIONS.filter((x) => isDue(progress.cards[x.id], now)).length, new: QUESTIONS.filter((x) => !progress.cards[x.id]).length, mistakes: QUESTIONS.filter((x) => isMistake(progress.cards[x.id])).length, all: QUESTIONS.length };
  }, [progress.cards]);

  return (
    <div className="space-y-5">
      {ids ? (
        <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
          <p><b>Отобранные вопросы</b> <span className="text-muted">({ids.length})</span></p>
          <button type="button" className="btn" onClick={() => restart()}>Показать все темы</button>
        </div>
      ) : (
        <section aria-label="Фильтры" className="card space-y-3 p-4">
          <div role="group" aria-label="Тема" className="flex flex-wrap gap-2">
            {[{ id: 'all', label: 'Все темы' }, ...CATEGORIES].map((c) => (
              <button key={c.id} type="button" className="chip" aria-pressed={category === c.id} onClick={() => change(() => setCategory(c.id))}>{c.label}</button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select aria-label="Какие вопросы" className="field" value={status} onChange={(e) => change(() => setStatus(e.target.value as TrainStatus))}>
              {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label} ({counts[s.id]})</option>)}
            </select>
            <select aria-label="Уровень" className="field" value={level} onChange={(e) => change(() => setLevel(e.target.value))}>
              <option value="all">Любой уровень</option>{LEVELS.map((l) => <option key={l}>{l}</option>)}
            </select>
            <label className="relative min-w-48 flex-1">
              <span className="sr-only">Поиск</span><Search aria-hidden className="absolute left-3 top-3 h-4 w-4 text-muted" />
              <input type="search" className="field w-full pl-9" placeholder="Поиск: Event Loop, JOIN, JWT" value={query} onChange={(e) => change(() => setQuery(e.target.value))} />
            </label>
          </div>
        </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented label="Режим" options={MODES} value={mode} onChange={setMode} />
        {q && <p className="text-sm text-muted">Вопрос {index + 1} из {queue.length}</p>}
      </div>

      {q && (
        <>
          {/* key создаёт карточку заново: ответ, таймер и подсказка не переходят к следующему вопросу */}
          <QuestionCard key={`${q.id}-${index}-${round}-${mode}`} q={q} mode={mode} last={index === queue.length - 1}
            onAnswer={(ok) => {
              setScore((s) => (ok ? { ...s, right: s.right + 1 } : { ...s, wrong: s.wrong + 1 }));
              if (!ok) setOnlyWrong((l) => (l.includes(q.id) ? l : [...l, q.id]));
              return answer(q.id, ok);
            }}
            onNext={next} />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button type="button" className="btn" disabled={index === 0} onClick={() => setIndex(index - 1)}><ChevronLeft aria-hidden className="h-4 w-4" />Назад</button>
            <button type="button" className="btn" disabled={queue.length < 2} onClick={() => setIndex((index + 1 + Math.floor(Math.random() * (queue.length - 1))) % queue.length)}><Shuffle aria-hidden className="h-4 w-4" />Случайный</button>
            <button type="button" className="btn" onClick={next}>Пропустить<ArrowRight aria-hidden className="h-4 w-4" /></button>
          </div>
          {mode !== 'cards' && <p className="hidden text-center text-sm text-muted md:block">Клавиши 1–4 выбирают ответ, Enter открывает следующий вопрос</p>}
        </>
      )}

      {finished && (
        <section className="card rise p-6 sm:p-8">
          <h1 className="text-2xl font-bold">Список пройден</h1>
          <p className="mt-2 text-muted">Верно: {score.right}, с ошибкой: {score.wrong}, пропущено: {Math.max(0, queue.length - score.right - score.wrong)}.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {onlyWrong.length > 0 && <button type="button" className="btn btn-primary" onClick={() => restart(onlyWrong)}>Повторить ошибки ({onlyWrong.length})</button>}
            <button type="button" className="btn" onClick={() => restart(ids)}><RotateCcw aria-hidden className="h-4 w-4" />Пройти ещё раз</button>
          </div>
        </section>
      )}

      {queue.length === 0 && (
        <section className="card p-6 sm:p-8">
          <h1 className="text-xl font-bold">{query ? 'Ничего не нашлось' : status === 'mistakes' ? 'Неразобранных ошибок нет' : status === 'due' ? 'На сегодня повторений нет' : 'Здесь пока нет вопросов'}</h1>
          <p className="mt-2 text-muted">{query ? 'Попробуйте другое слово или сбросьте фильтры.' : 'Выберите другую тему или откройте все вопросы.'}</p>
          <button type="button" className="btn btn-primary mt-4" onClick={() => change(() => { setCategory('all'); setStatus('all'); setLevel('all'); setQuery(''); })}>Показать все вопросы</button>
        </section>
      )}
    </div>
  );
}

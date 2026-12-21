import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import type { LiveName } from '../content';
import { Code } from './Code';

function Pick<T extends string>({ label, options, value, onChange }: { label: string; options: readonly T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-1.5">
      <span className="mr-1 text-sm text-muted">{label}</span>
      {options.map((o) => (
        <button key={o} type="button" className="chip font-mono text-xs" aria-pressed={o === value} onClick={() => onChange(o)}>{o}</button>
      ))}
    </div>
  );
}

const Stage = ({ children }: { children: ReactNode }) => <div className="space-y-3 rounded-xl border border-line bg-bg p-4">{children}</div>;

/* ---------- Event Loop ---------- */

const LOOP_CODE = [
  "console.log('1');",
  "setTimeout(() => console.log('4'), 0);",
  "Promise.resolve().then(() => console.log('3'));",
  "console.log('2');",
];
interface LoopStep { line: number; stack: string[]; micro: string[]; macro: string[]; out: string; note: string }
const LOOP_STEPS: LoopStep[] = [
  { line: 0, stack: ["log('1')"], micro: [], macro: [], out: '1', note: 'Синхронный код выполняется сразу.' },
  { line: 1, stack: ['setTimeout'], micro: [], macro: ["log('4')"], out: '1', note: 'Коллбэк таймера попадает в очередь макрозадач, даже если задержка 0.' },
  { line: 2, stack: ['then'], micro: ["log('3')"], macro: ["log('4')"], out: '1', note: 'Промис уже выполнен, поэтому then ставит коллбэк в очередь микрозадач.' },
  { line: 3, stack: ["log('2')"], micro: ["log('3')"], macro: ["log('4')"], out: '1 2', note: 'Синхронный код ещё не закончился, очереди ждут.' },
  { line: -1, stack: ["log('3')"], micro: [], macro: ["log('4')"], out: '1 2 3', note: 'Стек пуст. Сначала выполняются все микрозадачи.' },
  { line: -1, stack: ["log('4')"], micro: [], macro: [], out: '1 2 3 4', note: 'И только теперь — одна макрозадача.' },
];

function EventLoop() {
  const [i, setI] = useState(0);
  const s = LOOP_STEPS[i];
  const column = (title: string, items: string[]) => (
    <div className="min-h-24 rounded-lg border border-line bg-panel p-2">
      <p className="mb-2 text-xs font-semibold text-muted">{title}</p>
      {items.length ? items.map((x) => <p key={x} className="rise rounded bg-accent-fill px-2 py-1 font-mono text-xs text-white">{x}</p>) : <p className="text-xs text-muted">пусто</p>}
    </div>
  );
  return (
    <Stage>
      <div className="code overflow-x-auto rounded-lg p-3 font-mono text-[13px] leading-7">
        {LOOP_CODE.map((l, n) => <div key={l} className={`whitespace-pre rounded px-2 ${n === s.line ? 'bg-indigo-500/40' : ''}`}>{l}</div>)}
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        {column('Стек вызовов', s.stack)}
        {column('Микрозадачи', s.micro)}
        {column('Макрозадачи', s.macro)}
      </div>
      <p aria-live="polite" className="text-sm"><b>Консоль:</b> <span className="font-mono text-good">{s.out}</span><br />{s.note}</p>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn" disabled={i === 0} onClick={() => setI(i - 1)}><ChevronLeft className="h-4 w-4" />Шаг назад</button>
        {i < LOOP_STEPS.length - 1
          ? <button type="button" className="btn btn-primary" onClick={() => setI(i + 1)}>Шаг вперёд<ChevronRight className="h-4 w-4" /></button>
          : <button type="button" className="btn btn-primary" onClick={() => setI(0)}><RotateCcw className="h-4 w-4" />Сначала</button>}
        <span className="text-sm text-muted">{i + 1} из {LOOP_STEPS.length}</span>
      </div>
    </Stage>
  );
}

/* ---------- Flexbox ---------- */

function Flex() {
  const [dir, setDir] = useState<'row' | 'column'>('row');
  const [justify, setJustify] = useState<'flex-start' | 'center' | 'flex-end' | 'space-between'>('flex-start');
  const [align, setAlign] = useState<'stretch' | 'flex-start' | 'center' | 'flex-end'>('center');
  const row = dir === 'row';
  return (
    <Stage>
      <Pick label="flex-direction" options={['row', 'column'] as const} value={dir} onChange={setDir} />
      <Pick label="justify-content" options={['flex-start', 'center', 'flex-end', 'space-between'] as const} value={justify} onChange={setJustify} />
      <Pick label="align-items" options={['stretch', 'flex-start', 'center', 'flex-end'] as const} value={align} onChange={setAlign} />
      <div className="flex h-56 gap-2 rounded-lg border-2 border-dashed border-accent/60 bg-panel p-2" style={{ flexDirection: dir, justifyContent: justify, alignItems: align }}>
        {[1, 2, 3].map((n) => <div key={n} className="grid min-h-10 min-w-14 place-items-center rounded-lg bg-accent-fill px-3 font-bold text-white">{n}</div>)}
      </div>
      <p className="text-sm text-muted">
        Главная ось {row ? 'горизонтальная →' : 'вертикальная ↓'}: по ней работает justify-content. Поперечная {row ? 'вертикальная ↓' : 'горизонтальная →'}: по ней — align-items.
      </p>
    </Stage>
  );
}

/* ---------- SQL JOIN ---------- */

const COMPANIES = [{ id: 1, name: 'Альфа' }, { id: 2, name: 'Вектор' }, { id: 3, name: 'Орион' }];
const DEALS = [{ title: 'Внедрение', cid: 1 }, { title: 'Поддержка', cid: 1 }, { title: 'Аудит', cid: 2 }, { title: 'Заявка с сайта', cid: null }];

function Mini({ caption, head, rows }: { caption: string; head: string[]; rows: (string | number | null)[][] }) {
  return (
    <table className="w-full text-left text-sm">
      <caption className="mb-1 text-left text-xs font-semibold text-muted">{caption}</caption>
      <thead><tr>{head.map((h) => <th key={h} className="border-b border-line px-2 py-1 font-mono text-xs">{h}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={`border-b border-line px-2 py-1 ${c === null ? 'font-mono text-warn' : ''}`}>{c ?? 'NULL'}</td>)}</tr>)}</tbody>
    </table>
  );
}

function SqlJoin() {
  const [kind, setKind] = useState<'INNER JOIN' | 'LEFT JOIN' | 'RIGHT JOIN'>('INNER JOIN');
  const matched = DEALS.flatMap((d) => COMPANIES.filter((c) => c.id === d.cid).map((c) => [c.name, d.title] as (string | null)[]));
  const rows = [...matched];
  if (kind === 'LEFT JOIN') for (const c of COMPANIES) if (!DEALS.some((d) => d.cid === c.id)) rows.push([c.name, null]);
  if (kind === 'RIGHT JOIN') for (const d of DEALS) if (!COMPANIES.some((c) => c.id === d.cid)) rows.push([null, d.title]);
  const note = {
    'INNER JOIN': 'Только пары. «Орион» без сделок и заявка без компании не попали в результат.',
    'LEFT JOIN': 'Все компании. У «Ориона» сделок нет, поэтому вместо названия NULL.',
    'RIGHT JOIN': 'Все сделки. У заявки с сайта компании нет, поэтому вместо неё NULL.',
  }[kind];
  return (
    <Stage>
      <Pick label="Соединение" options={['INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN'] as const} value={kind} onChange={setKind} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Mini caption="companies (слева)" head={['id', 'name']} rows={COMPANIES.map((c) => [c.id, c.name])} />
        <Mini caption="deals (справа)" head={['title', 'company_id']} rows={DEALS.map((d) => [d.title, d.cid])} />
      </div>
      <Code label="Запрос">{`SELECT c.name, d.title\nFROM companies c\n${kind} deals d ON d.company_id = c.id;`}</Code>
      <div aria-live="polite" className="rounded-lg border border-good/50 bg-panel p-3"><Mini caption={`Результат: ${rows.length} строк${rows.length < 5 ? 'и' : ''}`} head={['name', 'title']} rows={rows} /></div>
      <p className="text-sm text-muted">{note}</p>
    </Stage>
  );
}

/* ---------- box-sizing ---------- */

function BoxSizing() {
  const [mode, setMode] = useState<'content-box' | 'border-box'>('content-box');
  const [padding, setPadding] = useState(20);
  const border = 4;
  const width = 180;
  const total = mode === 'content-box' ? width + 2 * padding + 2 * border : width;
  return (
    <Stage>
      <Pick label="box-sizing" options={['content-box', 'border-box'] as const} value={mode} onChange={setMode} />
      <label className="flex items-center gap-3 text-sm">
        <span className="font-mono">padding: {padding}px</span>
        <input type="range" min={0} max={36} value={padding} onChange={(e) => setPadding(Number(e.target.value))} className="flex-1 accent-indigo-500" />
      </label>
      <div className="overflow-x-auto pb-1">
        <p className="mb-1 w-[180px] border-x-2 border-warn text-center text-xs text-warn">width: 180px</p>
        <div className="border-good bg-accent/30 transition-all" style={{ boxSizing: mode, width, padding, borderWidth: border, borderStyle: 'solid' }}>
          <div className="bg-accent-fill py-3 text-center text-sm text-white">контент</div>
        </div>
      </div>
      <p aria-live="polite" className="text-sm">
        Ширина на экране: <b>{total}px</b>{mode === 'content-box' ? ` = 180 + 2 × ${padding} + 2 × ${border}` : ', а контент сжался'}
      </p>
    </Stage>
  );
}

/* ---------- position ---------- */

const POSITION_NOTE = {
  static: 'Обычный поток. top и left не действуют.',
  relative: 'Блок сдвинут, но его место в потоке сохранилось: блок 3 не сдвинулся.',
  absolute: 'Блок выпал из потока, блок 3 занял его место. Отсчёт от предка с position: relative.',
  fixed: 'Блок выпал из потока и не двигается при прокрутке. Прокрутите область.',
  sticky: 'Блок стоит на месте, а при прокрутке прилипает к верхнему краю. Прокрутите область.',
} as const;

function Position() {
  const [pos, setPos] = useState<keyof typeof POSITION_NOTE>('static');
  const style: CSSProperties = { position: pos, ...(pos === 'sticky' ? { top: 0 } : pos === 'static' ? {} : { top: 24, left: 48 }) };
  const box = 'h-12 w-40 rounded-lg grid place-items-center font-semibold text-sm';
  return (
    <Stage>
      <Pick label="position" options={['static', 'relative', 'absolute', 'fixed', 'sticky'] as const} value={pos} onChange={setPos} />
      {/* transform делает эту область «окном» для fixed */}
      <div style={{ transform: 'translateZ(0)' }}>
        <div tabIndex={0} role="region" aria-label="Область с прокруткой" className="h-52 overflow-y-auto rounded-lg border-2 border-dashed border-accent/60 bg-panel">
          <div className="relative space-y-2 p-2">
            <div className={`${box} bg-raised`}>1</div>
            <div className={`${box} z-10 bg-accent-fill text-white shadow-lg`} style={style}>2 · {pos}</div>
            {[3, 4, 5, 6, 7].map((n) => <div key={n} className={`${box} bg-raised`}>{n}</div>)}
          </div>
        </div>
      </div>
      <p aria-live="polite" className="text-sm text-muted">{POSITION_NOTE[pos]}</p>
    </Stage>
  );
}

/* ---------- Optimistic UI ---------- */

function Optimistic() {
  const columns = ['Новая', 'Переговоры', 'Оплата'];
  const [col, setCol] = useState(0);
  const [answer, setAnswer] = useState<'успех' | 'ошибка'>('успех');
  const [status, setStatus] = useState<'idle' | 'pending' | 'ok' | 'fail'>('idle');
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const move = (to: number) => {
    const before = col;
    setCol(to);
    setStatus('pending');
    timer.current = window.setTimeout(() => {
      if (answer === 'ошибка') setCol(before);
      setStatus(answer === 'ошибка' ? 'fail' : 'ok');
    }, 1400);
  };
  const text = {
    idle: 'Передвиньте карточку. Сервер ответит через полторы секунды.',
    pending: 'Карточка уже на новом месте, а запрос PATCH ещё в пути…',
    ok: 'Сервер подтвердил. Пользователь не ждал ни секунды.',
    fail: 'Сервер отказал, поэтому карточка вернулась на место.',
  }[status];
  return (
    <Stage>
      <Pick label="Ответ сервера" options={['успех', 'ошибка'] as const} value={answer} onChange={setAnswer} />
      <div className="grid grid-cols-3 gap-2">
        {columns.map((c, i) => (
          <div key={c} className="min-h-28 rounded-lg border border-line bg-panel p-2">
            <p className="mb-2 text-xs font-semibold text-muted">{c}</p>
            {i === col && <div className={`rise rounded-lg p-2 text-sm font-semibold text-white ${status === 'pending' ? 'bg-accent-fill/70' : 'bg-accent-fill'}`}>ООО «Альфа»<br /><span className="font-normal">120 000 ₽</span></div>}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn" disabled={col === 0 || status === 'pending'} onClick={() => move(col - 1)}><ChevronLeft className="h-4 w-4" />Влево</button>
        <button type="button" className="btn btn-primary" disabled={col === 2 || status === 'pending'} onClick={() => move(col + 1)}>Вправо<ChevronRight className="h-4 w-4" /></button>
      </div>
      <p aria-live="polite" className={`text-sm ${status === 'fail' ? 'text-bad' : status === 'ok' ? 'text-good' : 'text-muted'}`}>{text}</p>
    </Stage>
  );
}

const DEMOS: Record<LiveName, () => ReactNode> = {
  'event-loop': EventLoop,
  flex: Flex,
  'sql-join': SqlJoin,
  'box-sizing': BoxSizing,
  position: Position,
  optimistic: Optimistic,
};

export function LiveDemo({ name }: { name: LiveName }) {
  const Demo = DEMOS[name];
  return <Demo />;
}

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowLeft, ArrowRight, Check, Lightbulb, Play, RotateCcw, X } from 'lucide-react';
import { TASKS, type RunReport, type Task, type TaskKind } from '../tasks';
import { runInWorker } from '../tasks/run';
import { SQL_DATA, SQL_SCHEMA } from '../tasks/sqlData';
import { useStore } from '../lib/store';
import { Code } from '../components/Code';
import { LevelBadge, Segmented } from '../components/ui';

const KINDS: { id: TaskKind | 'all'; label: string }[] = [{ id: 'all', label: 'Все' }, { id: 'js', label: 'JavaScript' }, { id: 'sql', label: 'SQL' }, { id: 'react', label: 'React' }];
const kindLabel = (k: TaskKind) => KINDS.find((x) => x.id === k)!.label;

function TaskList({ open }: { open: (id: string) => void }) {
  const { progress } = useStore();
  const [kind, setKind] = useState<TaskKind | 'all'>('all');
  const list = TASKS.filter((t) => kind === 'all' || t.kind === kind);
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Задачи</h1>
        <p className="mt-1 max-w-[65ch] text-muted">Код выполняется прямо в браузере и проверяется тестами. Застряли — откройте подсказку, их три. В конце есть решение с разбором.</p>
      </div>
      <Segmented label="Раздел" options={KINDS} value={kind} onChange={setKind} />
      <ul className="grid gap-3 md:grid-cols-2">
        {list.map((t) => {
          const s = progress.solvedTasks[t.id];
          return (
            <li key={t.id}>
              <button type="button" onClick={() => open(t.id)} className="card flex h-full w-full flex-col items-start gap-2 p-4 text-left transition-colors hover:border-accent">
                <span className="flex w-full items-center gap-2 text-sm text-muted">{kindLabel(t.kind)}<LevelBadge level={t.level} />
                  {s && <span className={`ml-auto flex items-center gap-1 font-semibold ${s.withSolution ? 'text-warn' : 'text-good'}`}><Check aria-hidden className="h-4 w-4" />{s.withSolution ? 'С решением' : 'Решено'}</span>}
                </span>
                <b className="text-lg leading-snug">{t.title}</b>
                <span className="text-sm text-muted">{t.context}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Results({ report }: { report: RunReport }) {
  const passed = report.results.filter((r) => r.passed).length;
  return (
    <div role="status" className="space-y-3">
      <p className="font-semibold">{passed === report.results.length ? <span className="text-good">Все тесты пройдены</span> : `Пройдено тестов: ${passed} из ${report.results.length}`}</p>
      <ul className="space-y-2">
        {report.results.map((r) => (
          <li key={r.name} className={`rounded-xl border p-3 text-sm ${r.passed ? 'border-good/40' : 'border-bad/50 bg-bad/5'}`}>
            <p className="flex items-start gap-2 font-medium">{r.passed ? <Check aria-label="Пройден" className="mt-0.5 h-4 w-4 shrink-0 text-good" /> : <X aria-label="Не пройден" className="mt-0.5 h-4 w-4 shrink-0 text-bad" />}{r.name}</p>
            {r.error && <p className="mt-2 break-words font-mono text-xs text-bad">{r.error}</p>}
            {r.expected !== undefined && (
              <dl className="mt-2 grid gap-x-3 gap-y-1 font-mono text-xs sm:grid-cols-[auto_1fr]">
                <dt className="text-muted">Ожидалось</dt><dd className="whitespace-pre-wrap break-words">{r.expected}</dd>
                <dt className="text-muted">Получено</dt><dd className="whitespace-pre-wrap break-words">{r.actual}</dd>
              </dl>
            )}
          </li>
        ))}
      </ul>
      {report.table && report.table.columns.length > 0 && (
        <div tabIndex={0} role="region" aria-label="Результат запроса" className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full text-left text-sm">
            <caption className="px-3 py-2 text-left font-semibold">Ваш результат</caption>
            <thead className="bg-raised"><tr>{report.table.columns.map((c, i) => <th key={i} className="px-3 py-2 font-mono text-xs">{c}</th>)}</tr></thead>
            <tbody>{report.table.rows.slice(0, 50).map((row, i) => <tr key={i} className="border-t border-line">{row.map((c, j) => <td key={j} className="px-3 py-1.5">{c === null ? <span className="font-mono text-xs text-warn">NULL</span> : c}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
      {report.logs.length > 0 && <div><p className="mb-1 text-sm font-semibold">Консоль</p><pre className="code max-h-60 overflow-auto rounded-xl p-3 font-mono text-xs">{report.logs.join('\n')}</pre></div>}
    </div>
  );
}

function TaskView({ task, close, next }: { task: Task; close: () => void; next: () => void }) {
  const { progress, solve, saveDraft } = useStore();
  const [code, setCode] = useState(progress.drafts[task.id] ?? task.starter);
  const [hints, setHints] = useState(0);
  const [solution, setSolution] = useState(false);
  /** Решение хоть раз открывали: опыт за такую попытку не начисляем. */
  const [peeked, setPeeked] = useState(false);
  const [report, setReport] = useState<RunReport | null>(null);
  const [running, setRunning] = useState(false);
  const [gained, setGained] = useState(0);
  const abort = useRef<AbortController>();
  useEffect(() => () => abort.current?.abort(), []);

  const edit = (v: string) => { setCode(v); saveDraft(task.id, v === task.starter ? null : v); };
  const run = async () => {
    if (running) return;
    const ctrl = (abort.current = new AbortController());
    setRunning(true);
    const r = await runInWorker(task.id, code, ctrl.signal);
    if (ctrl.signal.aborted) return;
    setRunning(false);
    setReport(r);
    if (r.results.every((x) => x.passed)) setGained(solve(task.id, peeked));
  };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); void run(); return; }
    // Escape выводит фокус из редактора, чтобы Tab снова работал для навигации.
    if (e.key === 'Escape') { e.currentTarget.blur(); return; }
    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      const el = e.currentTarget;
      const at = el.selectionStart;
      edit(code.slice(0, at) + '  ' + code.slice(el.selectionEnd));
      requestAnimationFrame(() => el.setSelectionRange(at + 2, at + 2));
    }
  };
  const success = report?.results.every((r) => r.passed);

  return (
    <div className="space-y-5">
      <button type="button" className="btn" onClick={close}><ArrowLeft aria-hidden className="h-4 w-4" />Все задачи</button>
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <section className="card space-y-5 p-5">
          <div>
            <p className="mb-2 flex items-center gap-2 text-sm text-muted">{kindLabel(task.kind)}<LevelBadge level={task.level} />{task.tags.join(', ')}</p>
            <h1 className="text-xl font-bold leading-snug sm:text-2xl">{task.title}</h1>
            <p className="mt-3 leading-relaxed">{task.prompt}</p>
            <p className="mt-3 text-sm text-muted">Зачем это в CRM: {task.context}</p>
          </div>
          <div>
            <h2 className="mb-2 font-bold">Пример</h2>
            <ul className="space-y-2">{task.examples.map((x) => (
              <li key={x.input} className="rounded-xl border border-line bg-bg p-3 font-mono text-xs leading-relaxed"><p className="break-words">{x.input}</p><p className="mt-1 break-words text-good">→ {x.output}</p></li>
            ))}</ul>
          </div>
          {task.kind === 'sql' && (
            <details className="rounded-xl border border-line p-3">
              <summary className="cursor-pointer font-semibold">Таблицы и данные</summary>
              <div className="mt-3 space-y-3"><Code label="Структура таблиц">{SQL_SCHEMA}</Code><Code label="Данные">{SQL_DATA}</Code>
                <p className="text-sm text-muted">Запросы выполняет SQLite. Для этих задач синтаксис совпадает с MySQL 8.</p></div>
            </details>
          )}
          <div>
            <h2 className="mb-2 font-bold">Подсказки</h2>
            <ol className="space-y-2">{task.hints.slice(0, hints).map((h, i) => <li key={h} className="rise rounded-xl border border-warn/40 bg-warn/5 p-3 text-sm"><b className="text-warn">{i + 1}.</b> <span className={i === 2 ? 'break-words font-mono text-xs' : ''}>{h}</span></li>)}</ol>
            {hints < 3 && <button type="button" className="chip mt-2" onClick={() => setHints(hints + 1)}><Lightbulb aria-hidden className="h-4 w-4 text-warn" />{hints ? 'Ещё подсказка' : 'Открыть подсказку'} ({hints} из 3)</button>}
          </div>
        </section>

        <section className="space-y-4">
          <div className="overflow-hidden rounded-2xl border border-line">
            <textarea aria-label="Редактор кода" aria-describedby="editor-help" spellCheck={false} autoCapitalize="off" autoCorrect="off" value={code} onChange={(e) => edit(e.target.value)} onKeyDown={onKey}
              rows={Math.min(26, Math.max(12, code.split('\n').length + 2))} className="code block w-full resize-y whitespace-pre p-4 font-mono text-[13px] leading-relaxed outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-400" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="btn btn-good" onClick={run} disabled={running}><Play aria-hidden className="h-4 w-4" />{running ? 'Проверяем…' : 'Проверить'}</button>
            <button type="button" className="btn" onClick={() => { edit(task.starter); setReport(null); }}><RotateCcw aria-hidden className="h-4 w-4" />Начать заново</button>
            <button type="button" className="btn" aria-expanded={solution} onClick={() => { setSolution(!solution); setPeeked(true); }}>{solution ? 'Скрыть решение' : 'Показать решение'}</button>
          </div>
          <p id="editor-help" className="text-sm text-muted">Ctrl + Enter — проверить. Черновик сохраняется сам. Esc — выйти из редактора.</p>
          {report && <Results report={report} />}
          {success && (
            <div className="card flex flex-wrap items-center justify-between gap-3 border-good/50 p-4">
              <p><b className="text-good">Задача решена.</b> {gained > 0 ? `+${gained} XP.` : peeked ? 'Решение было открыто, поэтому без опыта. Попробуйте повторить по памяти завтра.' : ''} Сравните свой код с разбором.</p>
              <button type="button" className="btn btn-primary" onClick={next}>Следующая<ArrowRight aria-hidden className="h-4 w-4" /></button>
            </div>
          )}
          {(solution || success) && (
            <div className="card rise space-y-4 p-5">
              <h2 className="text-lg font-bold">Решение и разбор</h2>
              <Code label="Решение">{task.solution}</Code>
              <ol className="list-decimal space-y-1.5 pl-5">{task.walkthrough.map((w) => <li key={w}>{w}</li>)}</ol>
              <p className="rounded-xl border border-warn/40 bg-warn/5 p-3"><b className="text-warn">Ловушка.</b> {task.pitfall}</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export function Tasks({ taskId, open }: { taskId?: string; open: (id?: string) => void }) {
  const i = TASKS.findIndex((t) => t.id === taskId);
  if (i < 0) return <TaskList open={open} />;
  return <TaskView key={taskId} task={TASKS[i]} close={() => open()} next={() => open(TASKS[(i + 1) % TASKS.length].id)} />;
}

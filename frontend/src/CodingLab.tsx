import React, { useState } from 'react';
import type { CodingTask } from './codingTasks';

export function CodingLab({ tasks }: { tasks: CodingTask[] }) {
  const [taskIndex, setTaskIndex] = useState(0);
  const task = tasks[taskIndex];
  const [code, setCode] = useState(task.starterCode);
  const [results, setResults] = useState<{ name: string; passed: boolean; error?: string }[]>([]);
  const [showSolution, setShowSolution] = useState(false);

  const selectTask = (idx: number) => {
    setTaskIndex(idx);
    setCode(tasks[idx].starterCode);
    setResults([]);
    setShowSolution(false);
  };

  const runTests = async () => {
    const next: { name: string; passed: boolean; error?: string }[] = [];
    try {
      const factory = new Function(`${code}\nreturn typeof ${task.fnName} === "function" ? ${task.fnName} : null;`);
      const fn = factory();
      if (!fn) {
        setResults([{ name: `Функция ${task.fnName} не найдена`, passed: false }]);
        return;
      }
      for (const test of task.tests) {
        try {
          next.push({ name: test.name, passed: Boolean(await test.run(fn)) });
        } catch (e) {
          next.push({ name: test.name, passed: false, error: e instanceof Error ? e.message : String(e) });
        }
      }
    } catch (e) {
      next.push({ name: 'Синтаксическая ошибка', passed: false, error: e instanceof Error ? e.message : String(e) });
    }
    setResults(next);
  };

  return (
    <section className="grid gap-4">
      <div className="flex gap-2 flex-wrap">
        {tasks.map((t, i) => (
          <button key={t.id} onClick={() => selectTask(i)} className={`px-3 py-2 rounded-xl text-xs border ${i === taskIndex ? 'bg-indigo-600 border-indigo-400 text-white' : 'bg-slate-900 border-slate-700 text-slate-300'}`}>
            {i + 1}. {t.title}
          </button>
        ))}
      </div>
      <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-2">
        <h3 className="text-lg font-bold text-white">{task.title} <span className="text-slate-400">({task.level})</span></h3>
        <p className="text-sm text-slate-300">{task.prompt}</p>
        <small className="text-amber-300">Ловушка: {task.pitfall}</small>
        <div className="flex gap-2 pt-2">{task.tags.map(tag => <span key={tag} className="px-2 py-1 rounded-md bg-slate-800 text-slate-300 text-xs">{tag}</span>)}</div>
      </div>
      <textarea aria-label="Код решения" rows={14} value={code} onChange={(e) => setCode(e.target.value)} className="w-full font-mono text-sm p-4 rounded-2xl bg-slate-950 border border-slate-700 text-slate-100" />
      <div className="flex gap-2 flex-wrap">
        <button onClick={runTests} className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-semibold">Запустить тесты</button>
        <button onClick={() => setShowSolution(s => !s)} className="px-4 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200">{showSolution ? 'Скрыть эталон' : 'Показать эталон'}</button>
        <button onClick={() => setCode(task.solution)} className="px-4 py-2 rounded-xl bg-indigo-600 text-white">Подставить эталон</button>
      </div>
      {results.length > 0 && <ul className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2">{results.map((r, i) => <li key={i} className={r.passed ? 'text-emerald-300' : 'text-rose-300'}>{r.passed ? 'PASS' : 'FAIL'} — {r.name}{r.error ? ` (${r.error})` : ''}</li>)}</ul>}
      {showSolution && <pre className="p-4 rounded-2xl overflow-x-auto bg-slate-950 border border-slate-800 text-sm text-slate-200"><code>{task.solution}</code></pre>}
    </section>
  );
}

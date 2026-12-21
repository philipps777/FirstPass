import { BookOpen, Code2, Flame, MessagesSquare, Repeat } from 'lucide-react';
import { CATEGORIES, QUESTIONS, QUESTION_BY_ID } from '../content';
import { TASKS } from '../tasks';
import { useStore } from '../lib/store';
import { dayKey, dayStreak, isDue, isMastered } from '../lib/progress';
import { plural, type TrainPreset } from '../lib/util';
import { Bar } from '../components/ui';

export function Today({ onTrain, go }: { onTrain: (p: TrainPreset) => void; go: (page: string) => void }) {
  const { progress: p } = useStore();
  const now = Date.now();
  const done = p.days[dayKey()] ?? 0;
  const streak = dayStreak(p.days);
  const due = QUESTIONS.filter((q) => isDue(p.cards[q.id], now)).length;
  const fresh = QUESTIONS.filter((q) => !p.cards[q.id]).length;
  const solved = TASKS.filter((t) => p.solvedTasks[t.id]).length;
  const weak = Object.entries(p.cards)
    .filter(([id, c]) => c.wrong > 0 && !isMastered(c) && QUESTION_BY_ID.has(id))
    .sort((a, b) => b[1].wrong - a[1].wrong)
    .slice(0, 5);

  const actions = [
    due > 0
      ? { icon: Repeat, title: `Повторить ${plural(due, 'вопрос', 'вопроса', 'вопросов')}`, text: 'Пора освежить их, пока не забылись.', run: () => onTrain({ status: 'due' }), main: true }
      : { icon: BookOpen, title: fresh ? 'Учить новые вопросы' : 'Все вопросы начаты', text: fresh ? `Ещё не открывали: ${fresh}.` : 'Повторения появятся по расписанию.', run: () => onTrain({ status: fresh ? 'new' : 'all' }), main: true },
    ...(due > 0 && fresh > 0 ? [{ icon: BookOpen, title: 'Учить новые вопросы', text: `Ещё не открывали: ${fresh}.`, run: () => onTrain({ status: 'new' }), main: false }] : []),
    { icon: MessagesSquare, title: 'Пройти собеседование', text: 'Вопросы на время, без подсказок, с отчётом.', run: () => go('interview'), main: false },
    { icon: Code2, title: 'Решать задачи', text: `JavaScript, SQL и React. Решено ${solved} из ${TASKS.length}.`, run: () => go('tasks'), main: false },
  ];

  return (
    <div className="space-y-8">
      <section className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">План на сегодня</h1>
            <p className="mt-1 text-muted">
              {done >= p.dailyGoal ? 'Цель на день выполнена. Можно остановиться или пройти ещё.' : `Сделано ${done} из ${p.dailyGoal}. Осталось ${p.dailyGoal - done}.`}
            </p>
          </div>
          {streak > 0 && <p className="flex items-center gap-2 font-semibold text-warn"><Flame aria-hidden className="h-5 w-5" />{plural(streak, 'день', 'дня', 'дней')} подряд</p>}
        </div>
        <div className="mt-4"><Bar value={done} max={p.dailyGoal} label="Цель на день" /></div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {actions.map((a) => (
            <button key={a.title} type="button" onClick={a.run}
              className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-colors ${a.main ? `border-transparent bg-accent-fill text-white hover:brightness-110 ${actions.length % 2 ? 'sm:col-span-2' : ''}` : 'border-line bg-raised hover:border-accent'}`}>
              <a.icon aria-hidden className="mt-0.5 h-5 w-5 shrink-0" />
              <span><b className="block">{a.title}</b><span className={`text-sm ${a.main ? 'text-white/90' : 'text-muted'}`}>{a.text}</span></span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-1 text-xl font-bold">Темы</h2>
        <p className="mb-4 max-w-[65ch] text-sm text-muted">Вопрос закреплён, когда вы трижды ответили верно с перерывами. Интервалы растут: 1, 3, 7, 14 и 30 дней.</p>
        <ul className="card divide-y divide-line">
          {CATEGORIES.map((c) => {
            const qs = QUESTIONS.filter((q) => q.category === c.id);
            const started = qs.filter((q) => p.cards[q.id]).length;
            const mastered = qs.filter((q) => isMastered(p.cards[q.id])).length;
            return (
              <li key={c.id} className="grid items-center gap-x-4 gap-y-2 p-4 sm:grid-cols-[11rem_1fr_auto]">
                <b>{c.label}</b>
                <div>
                  <div role="img" aria-label={`Закреплено ${mastered}, начато ${started} из ${qs.length}`} className="relative h-2 overflow-hidden rounded-full bg-raised">
                    <div className="absolute inset-y-0 left-0 bg-accent-fill/60" style={{ width: `${(started / qs.length) * 100}%` }} />
                    <div className="absolute inset-y-0 left-0 bg-good" style={{ width: `${(mastered / qs.length) * 100}%` }} />
                  </div>
                  <p className="mt-1.5 text-sm text-muted">Начато {started} из {qs.length}, закреплено {mastered}</p>
                </div>
                <button type="button" className="btn" onClick={() => onTrain({ category: c.id })}>Учить<span className="sr-only"> {c.label}</span></button>
              </li>
            );
          })}
        </ul>
      </section>

      {(weak.length > 0 || p.interviews.length > 0) && (
        <div className="grid gap-6 lg:grid-cols-2">
          {weak.length > 0 && (
            <section>
              <h2 className="mb-3 text-xl font-bold">Слабые места</h2>
              <ul className="card divide-y divide-line">
                {weak.map(([id, c]) => (
                  <li key={id}><button type="button" className="w-full p-4 text-left hover:bg-raised" onClick={() => onTrain({ ids: [id] })}>
                    <span className="block font-medium">{QUESTION_BY_ID.get(id)!.question}</span>
                    <span className="text-sm text-muted">Ошибок: {c.wrong}</span>
                  </button></li>
                ))}
              </ul>
            </section>
          )}
          {p.interviews.length > 0 && (
            <section>
              <h2 className="mb-3 text-xl font-bold">Прошлые собеседования</h2>
              <ul className="card divide-y divide-line">
                {p.interviews.slice(0, 5).map((r) => {
                  const pct = r.total ? Math.round((r.score / r.total) * 100) : 0;
                  return (
                    <li key={r.at} className="grid grid-cols-[1fr_6rem_3rem] items-center gap-3 p-4">
                      <span>{new Date(r.at).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })}<span className="block text-sm text-muted">{r.format === 'oral' ? 'Устно' : 'С вариантами'}, {plural(r.total, 'вопрос', 'вопроса', 'вопросов')}</span></span>
                      <Bar value={pct} max={100} label="Результат" />
                      <b className="text-right">{pct}%</b>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { KEY, answerCard, emptyProgress, loadProgress, saveProgress, solveTask, type InterviewResult, type Progress } from './progress';

interface Store {
  progress: Progress;
  /** Записывает ответ и возвращает начисленный опыт. */
  answer(id: string, correct: boolean): number;
  solve(taskId: string, withSolution: boolean): number;
  saveDraft(taskId: string, code: string | null): void;
  addInterview(result: InterviewResult): void;
  setGoal(goal: number): void;
  replace(next: Progress): void;
  reset(): void;
}

const Ctx = createContext<Store | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState(loadProgress);
  // Ref нужен, чтобы несколько ответов подряд (отчёт собеседования) считались от свежего состояния.
  const latest = useRef(progress);

  const commit = useCallback((next: Progress) => {
    latest.current = next;
    setProgress(next);
    saveProgress(next);
  }, []);

  useEffect(() => {
    const sync = (e: StorageEvent) => {
      if (e.key !== KEY) return;
      latest.current = loadProgress();
      setProgress(latest.current);
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  const actions = useMemo(
    () => ({
      answer(id: string, correct: boolean) {
        const { next, gained } = answerCard(latest.current, id, correct);
        commit(next);
        return gained;
      },
      solve(taskId: string, withSolution: boolean) {
        const { next, gained } = solveTask(latest.current, taskId, withSolution);
        commit(next);
        return gained;
      },
      saveDraft(taskId: string, code: string | null) {
        const drafts = { ...latest.current.drafts };
        if (code === null) delete drafts[taskId];
        else drafts[taskId] = code;
        commit({ ...latest.current, drafts });
      },
      addInterview(result: InterviewResult) {
        commit({ ...latest.current, interviews: [result, ...latest.current.interviews].slice(0, 30) });
      },
      setGoal(dailyGoal: number) {
        commit({ ...latest.current, dailyGoal });
      },
      replace: commit,
      reset() {
        commit(emptyProgress());
      },
    }),
    [commit],
  );

  const value = useMemo(() => ({ progress, ...actions }), [progress, actions]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore вызван вне ProgressProvider');
  return s;
}

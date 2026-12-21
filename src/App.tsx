import { useCallback, useEffect, useState } from 'react';
import { Moon, Settings as Gear, Sun, Trophy } from 'lucide-react';
import { ProgressProvider, useStore } from './lib/store';
import { rankOf } from './lib/progress';
import type { TrainPreset } from './lib/util';
import { Settings } from './components/Settings';
import { Today } from './pages/Today';
import { Train } from './pages/Train';
import { Interview } from './pages/Interview';
import { Tasks } from './pages/Tasks';

const PAGES = [{ id: 'today', label: 'Сегодня' }, { id: 'train', label: 'Вопросы' }, { id: 'interview', label: 'Собеседование' }, { id: 'tasks', label: 'Задачи' }];

/** Адрес вида #tasks/code-3: страница переживает перезагрузку, работает кнопка «Назад». */
function useHash(): [string, string | undefined] {
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const on = () => { setHash(window.location.hash); window.scrollTo({ top: 0 }); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const [page, arg] = hash.slice(1).split('/');
  return [PAGES.some((p) => p.id === page) ? page : 'today', arg];
}

function useTheme() {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('firstpass_theme', theme); } catch { /* тема просто не запомнится */ }
  }, [theme]);
  return [theme, () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))] as const;
}

function Shell() {
  const { progress } = useStore();
  const [page, arg] = useHash();
  const [theme, toggleTheme] = useTheme();
  const [settings, setSettings] = useState(false);
  const [running, setRunning] = useState(false);
  const [train, setTrain] = useState<{ preset: TrainPreset; key: number }>({ preset: {}, key: 0 });
  const go = useCallback((to: string) => { window.location.hash = to; }, []);
  const onTrain = useCallback((preset: TrainPreset) => { setTrain((t) => ({ preset, key: t.key + 1 })); go('train'); }, [go]);
  const { current, next } = rankOf(progress.xp);

  return (
    <>
      <a href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }} className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-accent-fill focus:p-3 focus:text-white">К содержанию</a>
      <header className="sticky top-0 z-30 border-b border-line bg-panel">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-2.5 sm:px-6">
          <a href="#today" className="text-lg font-extrabold tracking-tight" onClick={(e) => running && e.preventDefault()}>First<span className="text-accent">Pass</span></a>
          {running
            ? <p className="text-sm text-muted">Идёт собеседование</p>
            : <nav aria-label="Разделы" className="order-last grid w-full grid-cols-[auto_auto_auto_auto] justify-between gap-1 sm:order-none sm:flex sm:w-auto sm:justify-start">
                {PAGES.map((p) => (
                  <a key={p.id} href={`#${p.id}`} aria-current={page === p.id ? 'page' : undefined}
                    onClick={() => p.id === 'train' && page !== 'train' && setTrain((t) => ({ preset: {}, key: t.key + 1 }))}
                    className={`grid min-h-10 place-items-center rounded-lg px-2 text-sm font-semibold sm:px-3 ${page === p.id ? 'bg-raised text-ink' : 'text-muted hover:text-ink'}`}>{p.label}</a>
                ))}
              </nav>}
          <div className="ml-auto flex items-center gap-1.5">
            <p className="mr-1 flex items-center gap-1.5 text-sm" title={next ? `До уровня ${next.title}: ${next.minXp - progress.xp} XP` : 'Высший уровень'}>
              <Trophy aria-hidden className="h-4 w-4 text-warn" /><b className="tabular-nums">{progress.xp}</b><span className="text-muted">XP<span className="hidden md:inline">, {current.title}</span></span>
            </p>
            <button type="button" className="btn border-transparent bg-transparent px-2.5" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'}>{theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>
            {!running && <button type="button" className="btn border-transparent bg-transparent px-2.5" onClick={() => setSettings(true)} aria-label="Настройки"><Gear className="h-4 w-4" /></button>}
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="mx-auto max-w-5xl px-4 py-6 outline-none sm:px-6 sm:py-8">
        {page === 'today' && <Today onTrain={onTrain} go={go} />}
        {page === 'train' && <Train key={train.key} preset={train.preset} />}
        {page === 'interview' && <Interview onTrain={onTrain} onRunning={setRunning} />}
        {page === 'tasks' && <Tasks taskId={arg} open={(id) => go(id ? `tasks/${id}` : 'tasks')} />}
      </main>
      {settings && <Settings onClose={() => setSettings(false)} />}
    </>
  );
}

export default function App() {
  return <ProgressProvider><Shell /></ProgressProvider>;
}

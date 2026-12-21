/**
 * Прогресс пользователя: интервальное повторение по системе Лейтнера, опыт, дневная цель,
 * история собеседований. Всё хранится в localStorage под одним ключом.
 */
export interface CardState {
  /** Коробка Лейтнера 0–5: чем выше, тем реже повторяем. */
  box: number;
  /** Когда повторить (мс). */
  due: number;
  right: number;
  wrong: number;
  /** День последнего начисления опыта: за один вопрос опыт даём не чаще раза в день. */
  xpDay?: string;
}

export interface InterviewResult {
  at: number;
  format: 'quiz' | 'oral';
  total: number;
  score: number;
  byCategory: Record<string, { score: number; total: number }>;
}

export interface Progress {
  version: 2;
  xp: number;
  streak: number;
  bestStreak: number;
  dailyGoal: number;
  cards: Record<string, CardState>;
  days: Record<string, number>;
  solvedTasks: Record<string, { at: number; withSolution: boolean }>;
  drafts: Record<string, string>;
  interviews: InterviewResult[];
}

export const KEY = 'firstpass_progress_v2';
/** Интервал в днях для каждой коробки. */
export const INTERVALS = [0, 1, 3, 7, 14, 30];
export const MASTERED_BOX = 3;

export const emptyProgress = (): Progress => ({
  version: 2,
  xp: 0,
  streak: 0,
  bestStreak: 0,
  dailyGoal: 15,
  cards: {},
  days: {},
  solvedTasks: {},
  drafts: {},
  interviews: [],
});

export function dayKey(ts = Date.now()): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Повторение назначаем на начало дня, чтобы вопрос был доступен с утра, а не «в 21:47». */
function dueAfter(days: number, now: number): number {
  if (days === 0) return now;
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d.getTime();
}

export const isDue = (c: CardState | undefined, now = Date.now()) => !!c && c.due <= now;
export const isMastered = (c: CardState | undefined) => !!c && c.box >= MASTERED_BOX;
/** Ошибка считается открытой, пока на вопрос не ответили верно. */
export const isMistake = (c: CardState | undefined) => !!c && c.box === 0 && c.wrong > 0;

export function answerCard(p: Progress, id: string, correct: boolean, now = Date.now()): { next: Progress; gained: number } {
  const prev = p.cards[id];
  const today = dayKey(now);
  const wasDue = !prev || prev.due <= now;
  const card: CardState = prev ? { ...prev } : { box: 0, due: now, right: 0, wrong: 0 };
  let gained = 0;

  if (correct) {
    card.right += 1;
    // Повторный верный ответ раньше срока не двигает карточку: иначе интервалы теряют смысл.
    if (wasDue) {
      card.box = Math.min(card.box + 1, INTERVALS.length - 1);
      card.due = dueAfter(INTERVALS[card.box], now);
      if (card.xpDay !== today) {
        gained = 20 + Math.min((p.streak + 1) * 2, 20);
        card.xpDay = today;
      }
    }
  } else {
    card.wrong += 1;
    card.box = 0;
    card.due = now;
  }

  const streak = correct ? p.streak + 1 : 0;
  return {
    gained,
    next: {
      ...p,
      xp: p.xp + gained,
      streak,
      bestStreak: Math.max(p.bestStreak, streak),
      cards: { ...p.cards, [id]: card },
      days: { ...p.days, [today]: (p.days[today] ?? 0) + 1 },
    },
  };
}

export function solveTask(p: Progress, taskId: string, withSolution: boolean, now = Date.now()): { next: Progress; gained: number } {
  const prev = p.solvedTasks[taskId];
  if (prev && (!prev.withSolution || withSolution)) return { next: p, gained: 0 };
  const gained = withSolution ? 0 : 60;
  const today = dayKey(now);
  return {
    gained,
    next: {
      ...p,
      xp: p.xp + gained,
      solvedTasks: { ...p.solvedTasks, [taskId]: { at: now, withSolution } },
      days: { ...p.days, [today]: (p.days[today] ?? 0) + 1 },
    },
  };
}

/** Сколько дней подряд человек занимается. Сегодняшний пропуск серию ещё не рвёт. */
export function dayStreak(days: Record<string, number>, now = Date.now()): number {
  const d = new Date(now);
  d.setHours(12, 0, 0, 0);
  if (!days[dayKey(d.getTime())]) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days[dayKey(d.getTime())]) {
    n += 1;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export const RANKS = [
  { minXp: 0, title: 'Стажёр' },
  { minXp: 300, title: 'Junior' },
  { minXp: 1200, title: 'Middle' },
  { minXp: 3000, title: 'Senior' },
];

export function rankOf(xp: number) {
  let i = 0;
  while (i + 1 < RANKS.length && xp >= RANKS[i + 1].minXp) i += 1;
  return { current: RANKS[i], next: RANKS[i + 1] as (typeof RANKS)[number] | undefined };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const num = (v: unknown, fallback = 0) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : fallback);

/** Приводит произвольный JSON к Progress. Возвращает null, если это не наш файл. */
export function parseProgress(raw: unknown): Progress | null {
  if (!isObj(raw) || raw.version !== 2 || !isObj(raw.cards)) return null;
  const p = emptyProgress();
  p.xp = num(raw.xp);
  p.streak = num(raw.streak);
  p.bestStreak = num(raw.bestStreak);
  p.dailyGoal = Math.max(1, num(raw.dailyGoal, 15));
  for (const [id, c] of Object.entries(raw.cards)) {
    if (!isObj(c)) continue;
    p.cards[id] = {
      box: Math.min(Math.floor(num(c.box)), INTERVALS.length - 1),
      due: num(c.due),
      right: num(c.right),
      wrong: num(c.wrong),
      ...(typeof c.xpDay === 'string' ? { xpDay: c.xpDay } : {}),
    };
  }
  if (isObj(raw.days)) for (const [d, n] of Object.entries(raw.days)) p.days[d] = num(n);
  if (isObj(raw.solvedTasks))
    for (const [id, t] of Object.entries(raw.solvedTasks))
      if (isObj(t)) p.solvedTasks[id] = { at: num(t.at), withSolution: t.withSolution === true };
  if (isObj(raw.drafts)) for (const [id, d] of Object.entries(raw.drafts)) if (typeof d === 'string') p.drafts[id] = d;
  if (Array.isArray(raw.interviews))
    p.interviews = raw.interviews.flatMap((r): InterviewResult[] => {
      if (!isObj(r)) return [];
      const byCategory: InterviewResult['byCategory'] = {};
      if (isObj(r.byCategory))
        for (const [k, v] of Object.entries(r.byCategory)) if (isObj(v)) byCategory[k] = { score: num(v.score), total: num(v.total) };
      return [{ at: num(r.at), format: r.format === 'oral' ? 'oral' : 'quiz', total: num(r.total), score: num(r.score), byCategory }];
    });
  return p;
}

/** Переносит прогресс первой версии сайта (ключи crm_quest_*). */
function migrateV1(): Progress | null {
  const list = (key: string): string[] => {
    try {
      const v = JSON.parse(localStorage.getItem(key) ?? '[]');
      return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
    } catch {
      return [];
    }
  };
  const xp = num(Number(localStorage.getItem('crm_quest_xp')));
  const mastered = list('crm_quest_mastered');
  const mistakes = list('crm_quest_mistakes');
  if (!xp && !mastered.length && !mistakes.length) return null;
  const now = Date.now();
  const p = emptyProgress();
  p.xp = xp;
  p.bestStreak = num(Number(localStorage.getItem('crm_quest_best_streak')));
  for (const id of mastered) p.cards[id] = { box: 1, due: now, right: 1, wrong: 0 };
  for (const id of mistakes) p.cards[id] = { box: 0, due: now, right: 0, wrong: 1 };
  return p;
}

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return parseProgress(JSON.parse(raw)) ?? emptyProgress();
    return migrateV1() ?? emptyProgress();
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(p: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    // Приватный режим или переполненное хранилище: тренажёр продолжает работать без сохранения.
  }
}

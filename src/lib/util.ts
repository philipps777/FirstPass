import type { Level, Question } from '../content';

export function shuffle<T>(list: readonly T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** plural(5, 'вопрос', 'вопроса', 'вопросов') → «5 вопросов» */
export function plural(n: number, one: string, few: string, many: string): string {
  const d = n % 10;
  const h = n % 100;
  const word = d === 1 && h !== 11 ? one : d >= 2 && d <= 4 && (h < 12 || h > 14) ? few : many;
  return `${n} ${word}`;
}

export const LEVELS: Level[] = ['Junior', 'Middle', 'Senior'];

export interface Option { text: string; correct: boolean; why?: string }
export const makeOptions = (q: Question): Option[] =>
  shuffle([{ text: q.correct, correct: true }, ...q.distractors.map((text, i) => ({ text, correct: false, why: q.whyWrong[i] }))]);

/** Фокус в поле ввода: горячие клавиши тренажёра в этот момент молчат. */
export const isTyping = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName));

export type TrainMode = 'quiz' | 'cards' | 'blitz';
export type TrainStatus = 'all' | 'due' | 'new' | 'mistakes';
export interface TrainPreset {
  category?: string;
  status?: TrainStatus;
  mode?: TrainMode;
  /** Готовый список вопросов, например ошибки собеседования. */
  ids?: string[];
}

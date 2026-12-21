import type { Level } from '../content/types.ts';

export type TaskKind = 'js' | 'sql' | 'react';

/** Инструменты, доступные тестам. Реализация — в core.ts. */
export interface Kit {
  wait(ms: number): Promise<void>;
  /** HTML компонента в виде строки. */
  html(component: Function, props: object): string;
  /** Видимый текст компонента: теги убраны, пробелы схлопнуты. */
  text(component: Function, props: object): string;
  /** Все key, найденные в дереве элементов. */
  keys(component: Function, props: object): string[];
  /** Запускает хук в мини-среде React: result.current, rerender(...args), unmount(). */
  hook<T>(hook: Function, ...args: unknown[]): { current: T; renders: number; rerender(...args: unknown[]): void; unmount(): void };
}

export interface CodeTest {
  name: string;
  /** Возвращает фактическое значение, раннер сравнивает его с expect. */
  run(fn: any, kit: Kit): unknown;
  expect: unknown;
}

interface TaskBase {
  id: string;
  title: string;
  level: Level;
  tags: string[];
  prompt: string;
  /** Зачем это нужно в настоящей CRM. */
  context: string;
  examples: { input: string; output: string }[];
  /** От общей идеи к почти готовому решению. */
  hints: [string, string, string];
  starter: string;
  solution: string;
  /** Пошаговый разбор решения. */
  walkthrough: string[];
  pitfall: string;
}

export interface CodeTask extends TaskBase {
  kind: 'js' | 'react';
  fnName: string;
  tests: CodeTest[];
}

export interface SqlTask extends TaskBase {
  kind: 'sql';
  /** Важен ли порядок строк. */
  ordered: boolean;
  /** Для UPDATE/DELETE: запрос, по которому сравниваем состояние таблиц. */
  checkQuery?: string;
}

export type Task = CodeTask | SqlTask;

export interface TestResult { name: string; passed: boolean; expected?: string; actual?: string; error?: string }
export interface TableData { columns: string[]; rows: (string | number | null)[][] }
export interface RunReport { results: TestResult[]; logs: string[]; table?: TableData }

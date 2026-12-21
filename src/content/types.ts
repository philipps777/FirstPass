export type Level = 'Junior' | 'Middle' | 'Senior';

/** Категория хранится только как латинский slug. Русские подписи — в content/categories.ts. */
export type CategoryId =
  | 'html-css'
  | 'javascript'
  | 'react'
  | 'sql-mysql'
  | 'typescript-api'
  | 'crm-architecture'
  | 'docker'
  | 'aws';

export type LiveName = 'event-loop' | 'flex' | 'sql-join' | 'box-sizing' | 'position' | 'optimistic';
export type SvgName =
  | 'box-model'
  | 'script-loading'
  | 'css-specificity'
  | 'reflow-repaint'
  | 'closure'
  | 'virtual-dom'
  | 'jwt-auth'
  | 'crm-pipeline'
  | 'docker-multistage'
  | 'aws-vpc';

export type Visual =
  /** Шаги слева направо. Шаг: «Название|пояснение». */
  | { visualType: 'flow'; steps: string[]; loop?: boolean }
  /** Таблица сравнения. head: названия колонок, rows: строки через «|», первая ячейка — признак. */
  | { visualType: 'compare'; head: string[]; rows: string[] }
  /** Вложенные слои, от внешнего к внутреннему. «Название|пояснение». */
  | { visualType: 'layers'; layers: string[] }
  /** Дерево: отступ двумя пробелами задаёт вложенность, «Узел|пояснение». */
  | { visualType: 'tree'; nodes: string[] }
  | { visualType: 'svg'; name: SvgName }
  | { visualType: 'live'; name: LiveName };

/** То, что автор пишет для каждого вопроса. Сам вопрос и полный ответ лежат в JSON-датасете. */
export interface QuestionExtra {
  level: Level;
  /** Короткая формулировка верного ответа для викторины. */
  correct: string;
  distractors: [string, string, string];
  /** Почему неверен дистрактор с тем же индексом. */
  whyWrong: [string, string, string];
  hint: string;
  commonMistake: string;
  /** Как сказать это вслух на собеседовании. */
  interviewPitch: string;
  visual: Visual;
  docsUrl: string[];
  codeExample?: string;
}

export interface Question extends QuestionExtra {
  id: string;
  category: CategoryId;
  question: string;
  answer: string;
}

export type ExtraMap = Record<string, QuestionExtra>;

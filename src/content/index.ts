import dataset from '../../crm_interview_agent_dataset.json';
import type { CategoryId, ExtraMap, Question } from './types.ts';
import { htmlCss } from './html-css.ts';
import { javascript } from './javascript.ts';
import { react } from './react.ts';
import { crmArchitecture, sql, typescriptApi } from './backend.ts';
import { aws, docker } from './infra.ts';

export * from './types.ts';
export * from './categories.ts';

const EXTRA: ExtraMap = { ...htmlCss, ...javascript, ...react, ...sql, ...typescriptApi, ...crmArchitecture, ...docker, ...aws };

/** Вопрос и полный ответ — из датасета, всё для обучения — из файлов content/*. Склеиваем по id. */
export const QUESTIONS: Question[] = dataset.items.flatMap((item) => {
  const extra = EXTRA[item.id];
  return extra
    ? [{ ...extra, id: item.id, category: item.category as CategoryId, question: item.question, answer: item.answer }]
    : [];
});

export const QUESTION_BY_ID = new Map(QUESTIONS.map((q) => [q.id, q]));

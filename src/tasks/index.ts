import type { Task } from './types.ts';
import { JS_TASKS } from './js.ts';
import { SQL_TASKS } from './sql.ts';
import { REACT_TASKS } from './react.ts';

export * from './types.ts';
export const TASKS: Task[] = [...JS_TASKS, ...SQL_TASKS, ...REACT_TASKS];

import initSqlJs from 'sql.js';
import wasmUrl from 'sql.js/dist/sql-wasm-browser.wasm?url';
import { runTask } from './core';
import { TASKS } from './index';

let sql: Promise<any> | undefined;
const loaders = { sql: () => (sql ??= initSqlJs({ locateFile: () => wasmUrl })) };

self.onmessage = async (e: MessageEvent<{ taskId: string; code: string }>) => {
  const task = TASKS.find((t) => t.id === e.data.taskId)!;
  // Движок загружаем до старта таймера: медленная сеть не должна выглядеть как бесконечный цикл.
  if (task.kind === 'sql') await loaders.sql();
  if (task.kind === 'react') await Promise.all([import('sucrase'), import('react'), import('react-dom/server')]);
  self.postMessage({ type: 'started' });
  self.postMessage({ type: 'done', report: await runTask(task, e.data.code, loaders) });
};

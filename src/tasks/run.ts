import type { RunReport } from './types';

const LIMIT_MS = 4000;
const LOAD_LIMIT_MS = 30000;

const failed = (name: string, error: string): RunReport => ({ results: [{ name, passed: false, error }], logs: [] });

/** Запускает код в отдельном потоке. Зависший код останавливаем, страница остаётся живой. */
export function runInWorker(taskId: string, code: string, signal?: AbortSignal): Promise<RunReport> {
  return new Promise((resolve) => {
    const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
    const finish = (report: RunReport) => {
      window.clearTimeout(timer);
      worker.terminate();
      resolve(report);
    };
    let timer = window.setTimeout(() => finish(failed('Не удалось загрузить среду запуска', 'Проверьте соединение и попробуйте ещё раз')), LOAD_LIMIT_MS);
    worker.onmessage = (e) => {
      if (e.data.type === 'started') {
        window.clearTimeout(timer);
        timer = window.setTimeout(() => finish(failed('Превышено время выполнения', 'Код работал дольше 4 секунд. Проверьте, нет ли бесконечного цикла или промиса без завершения.')), LIMIT_MS);
      } else finish(e.data.report);
    };
    worker.onerror = (e) => finish(failed('Среда запуска остановилась', e.message || 'Неизвестная ошибка'));
    signal?.addEventListener('abort', () => finish(failed('Запуск отменён', '')));
    worker.postMessage({ taskId, code });
  });
}

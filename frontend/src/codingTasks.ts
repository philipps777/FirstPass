export interface CodingTestCase {
  name: string;
  input: string;
  expected: string;
  run: (fn: Function) => boolean | Promise<boolean>;
}

export interface CodingTask {
  id: string;
  title: string;
  level: 'Junior' | 'Middle' | 'Senior';
  tags: string[];
  prompt: string;
  fnName: string;
  starterCode: string;
  solution: string;
  pitfall: string;
  tests: CodingTestCase[];
}

export const CODING_TASKS: CodingTask[] = [
  {
    id: 'code-1',
    title: 'Группировка сделок по этапам воронки',
    level: 'Junior',
    tags: ['Arrays', 'CRM'],
    prompt: 'Напишите groupDealsByStage(deals), которая принимает массив сделок { id, stage, amount } и возвращает объект { [stage]: { count, total } }.',
    fnName: 'groupDealsByStage',
    starterCode: `function groupDealsByStage(deals) {\n  // Ваш код здесь\n}`,
    solution: `function groupDealsByStage(deals) {\n  return deals.reduce((acc, deal) => {\n    if (!acc[deal.stage]) acc[deal.stage] = { count: 0, total: 0 };\n    acc[deal.stage].count += 1;\n    acc[deal.stage].total += deal.amount;\n    return acc;\n  }, {});\n}`,
    pitfall: 'Не мутируйте внешний объект и корректно обрабатывайте пустой массив [].',
    tests: [
      { name: 'Группирует несколько этапов', input: 'несколько сделок', expected: 'count и total для этапов', run: (fn) => { const r = fn([{ id: 1, stage: 'new', amount: 100 }, { id: 2, stage: 'new', amount: 200 }, { id: 3, stage: 'won', amount: 500 }]); return r?.new?.count === 2 && r?.new?.total === 300 && r?.won?.total === 500; } },
      { name: 'Пустой массив', input: '[]', expected: '{}', run: (fn) => Object.keys(fn([]) || {}).length === 0 }
    ]
  },
  {
    id: 'code-2',
    title: 'Дедупликация лидов по email',
    level: 'Junior',
    tags: ['Map', 'Data Cleaning'],
    prompt: 'Реализуйте deduplicateLeads(leads). Дубликаты по email без учета регистра объединяются: оставьте запись с более свежим updatedAt.',
    fnName: 'deduplicateLeads',
    starterCode: `function deduplicateLeads(leads) {\n  // Ваш код здесь\n}`,
    solution: `function deduplicateLeads(leads) {\n  const map = new Map();\n  for (const lead of leads) {\n    const key = lead.email.trim().toLowerCase();\n    const prev = map.get(key);\n    if (!prev || new Date(lead.updatedAt) >= new Date(prev.updatedAt)) map.set(key, { ...lead, email: key });\n  }\n  return [...map.values()];\n}`,
    pitfall: 'Сравнение строк дат вместо timestamp/Date может дать неверный порядок.',
    tests: [
      { name: 'Убирает дубликаты и берет свежий', input: '2 записи с разным регистром email', expected: '1 запись с amount: 900', run: (fn) => { const r = fn([{ id: 1, email: 'test@mail.com', amount: 300, updatedAt: '2026-01-01' }, { id: 2, email: 'TEST@mail.com', amount: 900, updatedAt: '2026-02-01' }]); return Array.isArray(r) && r.length === 1 && r[0].amount === 900; } }
    ]
  },
  {
    id: 'code-3',
    title: 'Debounce для живого поиска',
    level: 'Middle',
    tags: ['Closures', 'Timers'],
    prompt: 'Напишите debounce(fn, delay), который откладывает вызов fn до окончания паузы delay мс.',
    fnName: 'debounce',
    starterCode: `function debounce(fn, delay) {\n  // Ваш код здесь\n}`,
    solution: `function debounce(fn, delay) {\n  let timerId = null;\n  return function (...args) {\n    clearTimeout(timerId);\n    timerId = setTimeout(() => fn.apply(this, args), delay);\n  };\n}`,
    pitfall: 'Потеря контекста this или аргументов при вызове обертки.',
    tests: [{ name: 'Возвращает функцию', input: 'debounce(() => {}, 100)', expected: 'typeof === "function"', run: (fn) => typeof fn(() => {}, 100) === 'function' }]
  },
  {
    id: 'code-4',
    title: 'Безопасный доступ по вложенному пути',
    level: 'Junior',
    tags: ['Objects', 'Defensive Code'],
    prompt: 'Напишите getByPath(obj, "company.billing.vat", fallback) для безопасного чтения глубоких полей ответа API.',
    fnName: 'getByPath',
    starterCode: `function getByPath(obj, path, fallback = null) {\n  // Ваш код здесь\n}`,
    solution: `function getByPath(obj, path, fallback = null) {\n  if (!obj || typeof path !== 'string') return fallback;\n  let current = obj;\n  for (const key of path.split('.')) {\n    if (current == null || !(key in current)) return fallback;\n    current = current[key];\n  }\n  return current === undefined ? fallback : current;\n}`,
    pitfall: 'Не путайте отсутствующее свойство с валидным значением 0 или false.',
    tests: [
      { name: 'Находит вложенное значение', input: '{ a: { b: 0 } }, "a.b", -1', expected: '0', run: (fn) => fn({ a: { b: 0 } }, 'a.b', -1) === 0 },
      { name: 'Возвращает fallback', input: '{}, "a.b", "N/A"', expected: '"N/A"', run: (fn) => fn({}, 'a.b', 'N/A') === 'N/A' }
    ]
  },
  {
    id: 'code-5',
    title: 'Retry с экспоненциальной задержкой',
    level: 'Middle',
    tags: ['Promises', 'Async/Await'],
    prompt: 'Напишите retryAsync(taskFn, retries = 3, baseDelay = 50), которая повторяет упавший промис.',
    fnName: 'retryAsync',
    starterCode: `async function retryAsync(taskFn, retries = 3, baseDelay = 50) {\n  // Ваш код здесь\n}`,
    solution: `async function retryAsync(taskFn, retries = 3, baseDelay = 50) {\n  let lastError;\n  for (let attempt = 0; attempt <= retries; attempt++) {\n    try { return await taskFn(); }\n    catch (err) { lastError = err; if (attempt < retries) await new Promise(r => setTimeout(r, baseDelay * 2 ** attempt)); }\n  }\n  throw lastError;\n}`,
    pitfall: 'Не забудьте пробросить последнюю ошибку.',
    tests: [{ name: 'Успех со 2-й попытки', input: 'первый сбой, затем OK', expected: 'OK', run: async (fn) => { let i = 0; return await fn(async () => (++i < 2 ? Promise.reject(new Error('503')) : 'OK'), 2, 1) === 'OK'; } }]
  },
  {
    id: 'code-6',
    title: 'Ограничитель параллельных запросов',
    level: 'Senior',
    tags: ['Concurrency', 'Promises'],
    prompt: 'Реализуйте asyncPool(limit, tasks): одновременно не более limit задач, а результат сохраняет исходный порядок.',
    fnName: 'asyncPool',
    starterCode: `async function asyncPool(limit, tasks) {\n  // Ваш код здесь\n}`,
    solution: `async function asyncPool(limit, tasks) {\n  const results = new Array(tasks.length);\n  let nextIndex = 0;\n  async function worker() {\n    while (nextIndex < tasks.length) {\n      const current = nextIndex++;\n      results[current] = await tasks[current]();\n    }\n  }\n  await Promise.all(Array.from({ length: Math.min(limit, tasks.length) }, worker));\n  return results;\n}`,
    pitfall: 'Сохраняйте порядок результатов по индексу.',
    tests: [{ name: 'Сохраняет лимит и порядок', input: 'limit = 2, 4 задачи', expected: 'maxActive <= 2 и [1,2,3,4]', run: async (fn) => { let active = 0; let maxActive = 0; const makeTask = (val: number) => async () => { active++; maxActive = Math.max(maxActive, active); await new Promise(r => setTimeout(r, 10)); active--; return val; }; const r = await fn(2, [1, 2, 3, 4].map(makeTask)); return maxActive <= 2 && JSON.stringify(r) === '[1,2,3,4]'; } }]
  }
];

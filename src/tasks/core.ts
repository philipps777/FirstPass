/** Ядро раннера: не зависит от браузера, поэтому те же тесты проходят и в scripts/check-tasks.mjs. */
import type { CodeTask, Kit, RunReport, SqlTask, TableData, Task, TestResult } from './types.ts';
import { SQL_DATA, SQL_HIDDEN, SQL_SCHEMA } from './sqlData.ts';

type SqlJs = { Database: new () => { run(sql: string): unknown; exec(sql: string): { columns: string[]; values: unknown[][] }[]; close(): void } };
export interface Loaders { sql: () => Promise<SqlJs> }

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

export function equal(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (!isObj(a) || !isObj(b) || Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  return ka.length === kb.length && ka.every((k) => Object.hasOwn(b, k) && equal(a[k], b[k]));
}

export function show(v: unknown, depth = 0): string {
  if (typeof v === 'string') return `'${v}'`;
  if (typeof v === 'function') return 'функция';
  if (v instanceof Error) return `${v.name}: ${v.message}`;
  if (v instanceof Promise) return 'Promise';
  if (!isObj(v)) return Object.is(v, -0) ? '-0' : String(v);
  if (depth > 5) return '…';
  if (Array.isArray(v)) return `[${v.map((x) => show(x, depth + 1)).join(', ')}]`;
  const body = Object.entries(v).map(([k, x]) => `${k}: ${show(x, depth + 1)}`).join(', ');
  return body ? `{ ${body} }` : '{}';
}

const message = (e: unknown) => (e instanceof Error ? `${e.name}: ${e.message}` : String(e));

/* ---------- Мини-среда для хуков ---------- */

interface Slot { value?: any; set?: Function; deps?: unknown[]; cleanup?: unknown }
class HookHost {
  slots: Slot[] = [];
  cursor = 0;
  renders = 0;
  current: any;
  args: unknown[];
  effects: (() => void)[] = [];
  rendering = false;
  dead = false;
  hook: Function;
  constructor(hook: Function, args: unknown[]) {
    this.hook = hook;
    this.args = args;
    this.render();
  }
  next(): [Slot, boolean] {
    const i = this.cursor++;
    const fresh = !this.slots[i];
    if (fresh && this.renders > 1) throw new Error('Порядок хуков изменился между рендерами');
    return [(this.slots[i] ??= {}), fresh];
  }
  render() {
    if (this.dead) return;
    if (++this.renders > 100) throw new Error('Слишком много рендеров: проверьте зависимости эффекта');
    const prev = active;
    active = this;
    this.cursor = 0;
    this.effects = [];
    this.rendering = true;
    try {
      this.current = this.hook(...this.args);
    } finally {
      this.rendering = false;
      active = prev;
    }
    for (const run of this.effects.splice(0)) run();
  }
  unmount() {
    this.dead = true;
    for (const s of this.slots) if (typeof s.cleanup === 'function') s.cleanup();
  }
}
let active: HookHost | null = null;
const host = () => {
  if (!active) throw new Error('Хук вызван вне компонента или другого хука');
  return active;
};
const changed = (a?: unknown[], b?: unknown[]) => !a || !b || a.length !== b.length || a.some((x, i) => !Object.is(x, b[i]));

const useState = (init: unknown) => {
  const h = host();
  const [s, fresh] = h.next();
  if (fresh) {
    s.value = typeof init === 'function' ? init() : init;
    s.set = (n: unknown) => {
      const v = typeof n === 'function' ? n(s.value) : n;
      if (h.dead || Object.is(v, s.value)) return;
      s.value = v;
      if (h.rendering) throw new Error('Состояние меняется прямо во время рендера');
      h.render();
    };
  }
  return [s.value, s.set];
};
const useMemo = (make: Function, deps?: unknown[]) => {
  const [s] = host().next();
  if (changed(s.deps, deps)) { s.value = make(); s.deps = deps; }
  return s.value;
};
const useEffect = (fn: Function, deps?: unknown[]) => {
  const h = host();
  const [s] = h.next();
  if (!changed(s.deps, deps)) return;
  s.deps = deps;
  h.effects.push(() => {
    if (typeof s.cleanup === 'function') s.cleanup();
    s.cleanup = fn();
  });
};
const fakeHooks = {
  useState,
  useEffect,
  useLayoutEffect: useEffect,
  useMemo,
  useCallback: (fn: Function, deps?: unknown[]) => useMemo(() => fn, deps),
  useRef: (v: unknown) => useMemo(() => ({ current: v }), []),
  useReducer: (reducer: Function, init: unknown) => {
    const [state, set] = useState(init);
    return [state, useMemo(() => (action: unknown) => set((s: unknown) => reducer(s, action)), [])];
  },
};

/* ---------- JS и React ---------- */

async function runCode(task: CodeTask, code: string): Promise<RunReport> {
  const logs: string[] = [];
  const log = (...a: unknown[]) => { if (logs.length < 100) logs.push(a.map((x) => (typeof x === 'string' ? x : show(x))).join(' ')); };
  const fakeConsole = { log, info: log, warn: log, error: log, debug: log, table: log };
  const scope: Record<string, unknown> = { console: fakeConsole };
  let source = code;
  const kit: Kit = {
    wait: (ms) => new Promise((r) => setTimeout(r, ms)),
    html: () => '', text: () => '', keys: () => [],
    hook: (hook, ...args) => {
      const h = new HookHost(hook, args);
      return {
        get current() { return h.current; },
        get renders() { return h.renders; },
        rerender: (...next: unknown[]) => { h.args = next; h.render(); },
        unmount: () => h.unmount(),
      };
    },
  };

  try {
    if (task.kind === 'react') {
      const [{ transform }, reactModule, server] = await Promise.all([import('sucrase'), import('react'), import('react-dom/server')]);
      const React = (reactModule as any).default ?? reactModule;
      const renderToStaticMarkup = (server as any).renderToStaticMarkup ?? (server as any).default.renderToStaticMarkup;
      source = transform(code, { transforms: ['jsx'], jsxRuntime: 'classic', production: true }).code;
      Object.assign(scope, fakeHooks, { React: { ...React, ...fakeHooks } });
      kit.html = (C, props) => renderToStaticMarkup(React.createElement(C, props));
      kit.text = (C, props) => kit.html(C, props).replace(/<!-- -->/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      kit.keys = (C, props) => {
        const keys: string[] = [];
        const walk = (n: any): void => {
          if (Array.isArray(n)) return n.forEach(walk);
          if (!React.isValidElement(n)) return;
          if ((n as any).key != null) keys.push(String((n as any).key));
          walk((n as any).props.children);
        };
        walk(C(props));
        return keys;
      };
    }
    // Код пишет сам пользователь для себя, а выполняется он в отдельном Worker с ограничением по времени.
    const factory = new Function(...Object.keys(scope), `${source}\n;return typeof ${task.fnName} === 'function' ? ${task.fnName} : null;`);
    const fn = factory(...Object.values(scope));
    if (!fn) return { results: [{ name: `Функция ${task.fnName} не найдена`, passed: false, error: 'Проверьте имя функции' }], logs };

    const results: TestResult[] = [];
    for (const test of task.tests) {
      try {
        const actual = await test.run(fn, kit);
        const passed = equal(actual, test.expect);
        results.push({ name: test.name, passed, ...(passed ? {} : { expected: show(test.expect), actual: show(actual) }) });
      } catch (e) {
        results.push({ name: test.name, passed: false, error: message(e) });
      }
    }
    return { results, logs };
  } catch (e) {
    return { results: [{ name: 'Код не запустился', passed: false, error: message(e) }], logs };
  }
}

/* ---------- SQL ---------- */

async function runSql(task: SqlTask, code: string, loaders: Loaders): Promise<RunReport> {
  const SQL = await loaders.sql();
  const exec = (data: string, query: string): TableData => {
    const db = new SQL.Database();
    try {
      db.run(SQL_SCHEMA);
      db.run(data);
      let out = db.exec(query);
      if (task.checkQuery) out = db.exec(task.checkQuery);
      const last = out[out.length - 1];
      return { columns: last?.columns ?? [], rows: (last?.values ?? []) as TableData['rows'] };
    } finally {
      db.close();
    }
  };
  const norm = (t: TableData) => {
    const rows = t.rows.map((r) => JSON.stringify(r));
    return task.ordered ? rows : rows.sort();
  };
  const brief = (t: TableData) => (t.rows.length ? t.rows.slice(0, 6).map((r) => r.map((c) => c ?? 'NULL').join(' | ')).join('\n') + (t.rows.length > 6 ? '\n…' : '') : 'пустой результат');

  let table: TableData | undefined;
  const results: TestResult[] = [];
  for (const [name, data] of [['На данных из примера', SQL_DATA], ['На другом наборе данных', SQL_HIDDEN]] as const) {
    try {
      const actual = exec(data, code);
      table ??= actual;
      const expected = exec(data, task.solution);
      const passed = equal(norm(actual), norm(expected));
      results.push({ name, passed, ...(passed ? {} : { expected: brief(expected), actual: brief(actual) }) });
    } catch (e) {
      results.push({ name, passed: false, error: e instanceof Error ? e.message : String(e) });
    }
  }
  return { results, logs: [], table };
}

export const runTask = (task: Task, code: string, loaders: Loaders): Promise<RunReport> =>
  task.kind === 'sql' ? runSql(task, code, loaders) : runCode(task, code);

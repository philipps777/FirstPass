import type { LiveName, SvgName, Visual } from './types.ts';

export const flow = (...steps: string[]): Visual => ({ visualType: 'flow', steps });
export const loop = (...steps: string[]): Visual => ({ visualType: 'flow', steps, loop: true });
export const layers = (...items: string[]): Visual => ({ visualType: 'layers', layers: items });
export const tree = (...nodes: string[]): Visual => ({ visualType: 'tree', nodes });
export const svg = (name: SvgName): Visual => ({ visualType: 'svg', name });
export const live = (name: LiveName): Visual => ({ visualType: 'live', name });
/** compare('Признак|A|B', 'строка|a|b', ...) */
export const compare = (head: string, ...rows: string[]): Visual => ({
  visualType: 'compare',
  head: head.split('|'),
  rows,
});

export const mdn = (path: string) => `https://developer.mozilla.org/ru/docs/${path}`;
/** Английская MDN: для статей, у которых нет русского перевода. */
export const mdnEn = (path: string) => `https://developer.mozilla.org/en-US/docs/${path}`;
export const reactDocs = (path: string) => `https://ru.react.dev/${path}`;
export const dockerDocs = (path: string) => `https://docs.docker.com/${path}`;
export const awsDocs = (path: string) => `https://docs.aws.amazon.com/${path}`;
export const mysqlDocs = (page: string) => `https://dev.mysql.com/doc/refman/8.4/en/${page}.html`;

// Проверяет базу вопросов: полноту, дистракторы, битую кодировку и баланс длины ответов.
import { readFileSync } from 'node:fs';
import { htmlCss } from '../src/content/html-css.ts';
import { javascript } from '../src/content/javascript.ts';
import { react } from '../src/content/react.ts';
import { sql, typescriptApi, crmArchitecture } from '../src/content/backend.ts';
import { docker, aws } from '../src/content/infra.ts';
import { CATEGORIES } from '../src/content/categories.ts';

const data = JSON.parse(readFileSync(new URL('../crm_interview_agent_dataset.json', import.meta.url), 'utf8'));
const extra = { ...htmlCss, ...javascript, ...react, ...sql, ...typescriptApi, ...crmArchitecture, ...docker, ...aws };
const slugs = new Set(CATEGORIES.map((c) => c.id));
const errors = [];
const err = (id, msg) => errors.push(`${id}: ${msg}`);
const broken = /\?{3,}|\uFFFD/;

for (const id of Object.keys(extra)) if (!data.items.some((i) => i.id === id)) err(id, 'нет такого вопроса в датасете');
let longest = 0, shortest = 0;
const visuals = {};
for (const item of data.items) {
  const q = extra[item.id];
  if (!slugs.has(item.category)) err(item.id, `неизвестная категория ${item.category}`);
  if (broken.test(item.question + item.answer)) err(item.id, 'битая кодировка в датасете');
  if (!q) { err(item.id, 'нет учебного контента'); continue; }
  const opts = [q.correct, ...q.distractors];
  if (q.distractors.length !== 3 || q.whyWrong.length !== 3) err(item.id, 'нужно 3 дистрактора и 3 пояснения');
  if (new Set(opts).size !== 4) err(item.id, 'варианты повторяются');
  if (opts.some((o) => o.includes('?'))) err(item.id, 'знак вопроса в варианте ответа');
  if (broken.test(JSON.stringify(q))) err(item.id, 'битая кодировка');
  for (const k of ['level', 'hint', 'commonMistake', 'interviewPitch', 'codeExample']) if (!q[k]) err(item.id, `пустое поле ${k}`);
  if (!q.docsUrl.length || q.docsUrl.some((u) => !u.startsWith('https://'))) err(item.id, 'нет ссылки на документацию');
  const v = q.visual;
  if (v.visualType === 'compare') for (const r of v.rows) if (r.split('|').length !== v.head.length) err(item.id, `строка таблицы не совпадает с шапкой: ${r}`);
  visuals[v.visualType] = (visuals[v.visualType] ?? 0) + 1;
  const len = opts.map((o) => o.length);
  if (len[0] === Math.max(...len)) longest++;
  if (len[0] === Math.min(...len)) shortest++;
  if (Math.max(...len) > 2 * Math.min(...len)) err(item.id, `длины вариантов сильно различаются: ${len}`);
}
const pct = (n) => Math.round((n / data.items.length) * 100);
console.log(`Вопросов: ${data.items.length}; визуализации:`, visuals);
console.log(`Верный ответ самый длинный: ${pct(longest)}%, самый короткий: ${pct(shortest)}% (при случайном распределении около 25%)`);
if (process.argv.includes('--links')) {
  const urls = [...new Set(Object.values(extra).flatMap((q) => q.docsUrl))];
  let i = 0;
  await Promise.all(Array.from({ length: 8 }, async () => {
    while (i < urls.length) {
      const u = urls[i++];
      try {
        const r = await fetch(u, { signal: AbortSignal.timeout(12000), headers: { 'user-agent': 'Mozilla/5.0 link-check' } });
        if (!r.ok) err('ссылка', `${r.status} ${u}`);
        await r.body?.cancel();
      } catch (e) { err('ссылка', `${e.name} ${u}`); }
    }
  }));
  console.log(`Проверено ссылок: ${urls.length}`);
}
if (errors.length) { console.error(`Ошибок: ${errors.length}\n` + errors.join('\n')); process.exitCode = 1; } else console.log('Контент в порядке');

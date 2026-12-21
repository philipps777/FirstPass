// Доказывает, что тесты задач честные: эталон проходит, заготовка и типичные ошибки — нет.
import initSqlJs from 'sql.js';
import { runTask } from '../src/tasks/core.ts';
import { TASKS } from '../src/tasks/index.ts';

let sql;
const loaders = { sql: () => (sql ??= initSqlJs()) };

const WRONG = {
  'code-1': ['function groupDealsByStage(d){return d.reduce((a,x)=>{a[x.stage]??={count:0,total:0};a[x.stage].count++;return a},{})}'],
  'code-2': ['function deduplicateLeads(l){const m=new Map();for(const x of l)m.set(x.email.trim().toLowerCase(),{...x,email:x.email.trim().toLowerCase()});return[...m.values()]}'],
  'code-3': ['function debounce(){return()=>{}}', 'function debounce(f,d){return(...a)=>setTimeout(()=>f(...a),d)}', 'function debounce(f,d){let t;return(...a)=>{clearTimeout(t);t=setTimeout(()=>f(...a),d)}}'],
  'code-4': ["function getByPath(o,p,f=null){return p.split('.').reduce((a,k)=>a?.[k],o)||f}"],
  'code-5': ['async function retryAsync(t,r=3){for(let i=0;i<r;i++){try{return await t()}catch{}}}', 'async function retryAsync(t,r=3){for(let i=0;;i++){try{return await t()}catch(e){if(i>=r)throw e}}}'],
  'code-6': ['async function asyncPool(l,t){return Promise.all(t.map(f=>f()))}', 'async function asyncPool(l,t){const r=[];for(let i=0;i<t.length;i+=l)r.push(...await Promise.all(t.slice(i,i+l).map(f=>f())));return r}'],
  'code-7': ['function diffFields(a,b){return Object.keys(b).filter(k=>a[k]!==b[k]).sort().map(k=>({field:k,from:a[k],to:b[k]}))}'],
  'code-8': ['function can(u,a){return u.permissions.some(p=>p.startsWith(a))}'],
  'code-9': ['function buildTree(items){const m={},r=[];for(const i of items){const n=m[i.id]={...i,children:[]};if(i.parentId===null)r.push(n);else m[i.parentId]?.children.push(n)}return r}'],
  'code-10': ['function cachedFetcher(load){const c=new Map();return async k=>{if(c.has(k))return c.get(k);const v=await load(k);c.set(k,v);return v}}', 'function cachedFetcher(load,t){const c=new Map();return k=>{const h=c.get(k);if(h&&h.e>Date.now())return h.p;const p=load(k);c.set(k,{p,e:Date.now()+t});return p}}'],
  'sql-1': ['SELECT title, amount FROM deals WHERE amount > 100000 ORDER BY amount DESC', 'SELECT title, amount FROM deals WHERE amount > 100000 AND deleted_at = NULL'],
  'sql-2': ['SELECT stage, COUNT(*), SUM(amount) FROM deals GROUP BY stage'],
  'sql-3': ['SELECT c.name FROM companies c JOIN deals d ON d.company_id = c.id', "SELECT 'Сфера'"],
  'sql-4': ["SELECT m.name, SUM(d.amount) t FROM managers m JOIN deals d ON d.manager_id=m.id WHERE d.stage='won' GROUP BY m.id HAVING t>150000 ORDER BY t DESC"],
  'sql-5': ['SELECT c.name, COUNT(*) FROM companies c LEFT JOIN deals d ON d.company_id=c.id AND d.deleted_at IS NULL GROUP BY c.id ORDER BY c.name', 'SELECT c.name, COUNT(d.id) FROM companies c LEFT JOIN deals d ON d.company_id=c.id WHERE d.deleted_at IS NULL GROUP BY c.id ORDER BY c.name'],
  'sql-6': ['SELECT email, COUNT(*) FROM contacts GROUP BY email HAVING COUNT(*)>1'],
  'sql-7': ["UPDATE deals SET deleted_at='2026-03-01' WHERE stage='lost'", "DELETE FROM deals WHERE stage='lost' AND deleted_at IS NULL"],
  'sql-8': ['SELECT m.name, d.title, MAX(d.amount) FROM managers m JOIN deals d ON d.manager_id=m.id GROUP BY m.id'],
  'react-1': ["function dealsReducer(s,a){if(a.type==='added'){s.deals.push(a.deal);return{...s}}if(a.type==='moved'){return{...s,deals:s.deals.map(d=>d.id===a.id?{...d,stage:a.stage}:d)}}if(a.type==='removed')return{...s,deals:s.deals.filter(d=>d.id!==a.id)};return s}"],
  'react-2': ["function DealCard({deal}){return <article><h3>{deal.title}</h3><p>{deal.amount?`${deal.amount} ₽`:'Сумма не указана'}</p>{deal.overdue&&<span>Просрочено</span>}</article>}"],
  'react-3': ['function DealList({deals}){if(!deals.length)return <p>Сделок пока нет</p>;return <ul>{deals.map((d,i)=><li key={i}>{d.title}</li>)}</ul>}'],
  'react-4': ['function useToggle(i=false){const[v,s]=useState(i);return[v,()=>s(!v)]}'],
  'react-5': ['function useDebouncedValue(v,d){const[x,s]=useState(v);useEffect(()=>{setTimeout(()=>s(v),d)},[v,d]);return x}', 'function useDebouncedValue(v){return v}'],
  'react-6': ['function createSelector(i,c){return s=>c(i(s))}'],
  'react-7': ['function createStore(r,i){let s=i;const l=[];return{getState:()=>s,dispatch(a){s=r(s,a);l.forEach(f=>f());return a},subscribe(f){l.push(f);return()=>{const k=l.indexOf(f);if(k>=0)l.splice(k,1)}}}}'],
};

const passes = (r) => r.results.length > 0 && r.results.every((x) => x.passed);
let bad = 0, wrongCount = 0;
await Promise.all(TASKS.map(async (task) => {
  const fail = (m) => { bad++; console.error(`${task.id}: ${m}`); };
  const good = await runTask(task, task.solution, loaders);
  if (!passes(good)) fail('эталон не проходит\n' + JSON.stringify(good.results.filter((x) => !x.passed), null, 1));
  if (passes(await runTask(task, task.starter, loaders))) fail('пустая заготовка проходит');
  if (!WRONG[task.id]) fail('нет ни одного заведомо неверного решения');
  for (const code of WRONG[task.id] ?? []) {
    wrongCount++;
    if (passes(await runTask(task, code, loaders))) fail(`неверное решение проходит: ${code.slice(0, 90)}`);
  }
}));
console.log(`Задач: ${TASKS.length}, неверных решений проверено: ${wrongCount}`);
if (bad) process.exitCode = 1; else console.log('Тесты задач честные');

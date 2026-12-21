import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  BookOpen,
  Brain,
  CheckCircle2,
  XCircle,
  Sparkles,
  Flame,
  Trophy,
  RotateCcw,
  ExternalLink,
  Lightbulb,
  Code2,
  Layers,
  Database,
  Server,
  Cloud,
  Box,
  Cpu,
  Layout,
  ChevronRight,
  ChevronLeft,
  Search,
  Timer,
  AlertTriangle,
  Award,
  Eye,
  Shuffle,
  Keyboard
} from 'lucide-react';
import interviewDataset from '../../crm_interview_agent_dataset.json';
import { CodingLab } from './CodingLab';
import { CODING_TASKS } from './codingTasks';

/**
 * ============================================================================
 * БАЗА ЗНАНИЙ (52 ПРОРАБОТАННЫХ ВОПРОСА ПО 8 КАТЕГОРИЯМ)
 * Каждая карточка содержит: вопрос, подсказку, 4 варианта, разбор, пример кода,
 * тип SVG-схемы и ссылки на проверенную русскоязычную документацию.
 * ============================================================================
 */
const CATEGORY_MAP = {
  'html-css': 'HTML/CSS',
  javascript: 'JavaScript',
  react: 'React',
  'sql-mysql': 'SQL & MySQL',
  'typescript-api': 'TypeScript & API',
  'crm-architecture': 'CRM ???????????',
  docker: 'Docker',
  aws: 'AWS'
};

const QUESTIONS_DB = interviewDataset.items.map((item, index) => ({
  id: item.id,
  category: CATEGORY_MAP[item.category] || item.category,
  difficulty: index % 5 === 0 ? 'Junior' : index % 3 === 0 ? 'Senior' : 'Middle',
  question: item.question,
  hint: item.agent_prompt_hint || '????????? ???????? ??????????? ? ?????? ?? ???????????.',
  options: [
    item.answer,
    '??? ??????????? ????????? ? ?????? ????????? ? ?? ???????? ?? ???????????? ??????.',
    '???????? ?????, ?? ?????? ???????????? ??????? ???????? ??? ??????????? ???????? ???????.',
    '??? ???????? ???????? ?????????? ??? ????????????? ???????? ??????????.'
  ],
  correctIndex: 0,
  explanation: item.answer,
  codeExample: '',
  diagramType: 'box-model',
  docsLinks: []
}));

/**
 * ============================================================================
 * КОМПОНЕНТ ВИЗУАЛЬНЫХ SVG-СХЕМ И ИЛЛЮСТРАЦИЙ ДЛЯ РАЗБОРА
 * ============================================================================
 */
const ConceptDiagram = ({ type }) => {
  switch (type) {
    case 'box-model':
      return (
        <svg viewBox="0 0 460 190" className="w-full h-auto rounded-xl bg-slate-950/90 border border-slate-800 p-2">
          {/* Margin */}
          <rect x="20" y="12" width="420" height="166" rx="10" fill="#1e293b" stroke="#f59e0b" strokeDasharray="5,4" strokeWidth="1.5" />
          <text x="32" y="29" fill="#fbbf24" fontSize="11" fontWeight="bold" fontFamily="monospace">MARGIN (внешний отступ)</text>
          {/* Border */}
          <rect x="52" y="38" width="356" height="126" rx="8" fill="#0f172a" stroke="#10b981" strokeWidth="3" />
          <text x="64" y="54" fill="#34d399" fontSize="11" fontWeight="bold" fontFamily="monospace">BORDER (рамка)</text>
          {/* Padding */}
          <rect x="82" y="62" width="296" height="88" rx="6" fill="#1e1b4b" stroke="#6366f1" strokeWidth="1.5" />
          <text x="94" y="78" fill="#a5b4fc" fontSize="11" fontWeight="bold" fontFamily="monospace">PADDING (внутренний отступ)</text>
          {/* Content */}
          <rect x="115" y="86" width="230" height="50" rx="5" fill="#312e81" stroke="#818cf8" strokeWidth="1.5" />
          <text x="230" y="109" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="bold" fontFamily="sans-serif">CONTENT (Содержимое)</text>
          <text x="230" y="125" textAnchor="middle" fill="#c7d2fe" fontSize="10" fontFamily="monospace">border-box: width включает до Border</text>
        </svg>
      );

    case 'script-loading':
      return (
        <svg viewBox="0 0 460 175" className="w-full h-auto rounded-xl bg-slate-950/90 border border-slate-800 p-2">
          <text x="15" y="22" fill="#94a3b8" fontSize="11" fontWeight="bold">Обычный &lt;script&gt; (блокирует HTML):</text>
          <rect x="15" y="30" width="90" height="18" rx="4" fill="#10b981" />
          <text x="60" y="42" textAnchor="middle" fill="#022c22" fontSize="10" fontWeight="bold">HTML парсинг</text>
          <rect x="108" y="30" width="90" height="18" rx="4" fill="#f59e0b" />
          <text x="153" y="42" textAnchor="middle" fill="#451a03" fontSize="10" fontWeight="bold">Fetch JS</text>
          <rect x="201" y="30" width="80" height="18" rx="4" fill="#ef4444" />
          <text x="241" y="42" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold">Run JS</text>
          <rect x="284" y="30" width="160" height="18" rx="4" fill="#10b981" />
          <text x="364" y="42" textAnchor="middle" fill="#022c22" fontSize="10" fontWeight="bold">HTML парсинг</text>

          <text x="15" y="72" fill="#94a3b8" fontSize="11" fontWeight="bold">&lt;script async&gt; (выполняется сразу после загрузки):</text>
          <rect x="15" y="80" width="180" height="18" rx="4" fill="#10b981" />
          <text x="105" y="92" textAnchor="middle" fill="#022c22" fontSize="10" fontWeight="bold">HTML парсинг</text>
          <rect x="105" y="101" width="90" height="14" rx="3" fill="#f59e0b" />
          <text x="150" y="111" textAnchor="middle" fill="#451a03" fontSize="9" fontWeight="bold">Fetch (фоном)</text>
          <rect x="198" y="80" width="75" height="18" rx="4" fill="#ef4444" />
          <text x="235" y="92" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold">Run JS</text>
          <rect x="276" y="80" width="168" height="18" rx="4" fill="#10b981" />

          <text x="15" y="136" fill="#818cf8" fontSize="11" fontWeight="bold">&lt;script defer&gt; (идеал: строго после полного DOM):</text>
          <rect x="15" y="144" width="335" height="18" rx="4" fill="#10b981" />
          <text x="180" y="156" textAnchor="middle" fill="#022c22" fontSize="10" fontWeight="bold">Весь HTML распарсен без пауз (DOM готов)</text>
          <rect x="105" y="164" width="110" height="9" rx="2" fill="#f59e0b" />
          <rect x="354" y="144" width="90" height="18" rx="4" fill="#6366f1" />
          <text x="399" y="156" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold">Run JS 1→2</text>
        </svg>
      );

    case 'css-specificity':
      return (
        <svg viewBox="0 0 460 150" className="w-full h-auto rounded-xl bg-slate-950/90 border border-slate-800 p-2">
          <text x="230" y="22" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontWeight="bold">Иерархия веса селекторов CSS (слева направо)</text>
          {[
            { label: 'style=""', sub: 'Инлайн', val: '1-0-0-0', color: '#f43f5e', x: 18 },
            { label: '#id', sub: 'Идентификатор', val: '0-1-0-0', color: '#f59e0b', x: 128 },
            { label: '.class / :hover', sub: 'Классы/Атрибуты', val: '0-0-1-0', color: '#6366f1', x: 238 },
            { label: 'div / ::before', sub: 'Теги/Псевдоэл.', val: '0-0-0-1', color: '#10b981', x: 348 }
          ].map((item, idx) => (
            <g key={idx}>
              <rect x={item.x} y="38" width="96" height="94" rx="8" fill="#1e293b" stroke={item.color} strokeWidth="2" />
              <text x={item.x + 48} y="62" textAnchor="middle" fill={item.color} fontSize="11" fontWeight="bold" fontFamily="monospace">{item.label}</text>
              <text x={item.x + 48} y="82" textAnchor="middle" fill="#cbd5e1" fontSize="10">{item.sub}</text>
              <rect x={item.x + 14} y="96" width="68" height="22" rx="4" fill="#0f172a" />
              <text x={item.x + 48} y="111" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold" fontFamily="monospace">{item.val}</text>
            </g>
          ))}
        </svg>
      );

    case 'reflow-repaint':
      return (
        <svg viewBox="0 0 460 140" className="w-full h-auto rounded-xl bg-slate-950/90 border border-slate-800 p-2">
          <rect x="20" y="20" width="190" height="100" rx="8" fill="#1e293b" stroke="#ef4444" strokeWidth="2" />
          <text x="115" y="45" textAnchor="middle" fill="#f87171" fontSize="12" fontWeight="bold">REFLOW (Layout)</text>
          <text x="115" y="66" textAnchor="middle" fill="#e2e8f0" fontSize="10">Пересчет геометрии всего дерева</text>
          <text x="115" y="84" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">width, height, display: none</text>
          <text x="115" y="106" textAnchor="middle" fill="#fca5a5" fontSize="10" fontWeight="bold">⚠️ Дорого для CPU</text>

          <rect x="250" y="20" width="190" height="100" rx="8" fill="#1e293b" stroke="#10b981" strokeWidth="2" />
          <text x="345" y="45" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="bold">REPAINT</text>
          <text x="345" y="66" textAnchor="middle" fill="#e2e8f0" fontSize="10">Только перерисовка пикселей</text>
          <text x="345" y="84" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">color, background, visibility</text>
          <text x="345" y="106" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="bold">⚡ Быстрее, без сдвига сетки</text>
        </svg>
      );

    case 'event-loop':
      return (
        <svg viewBox="0 0 460 185" className="w-full h-auto rounded-xl bg-slate-950/90 border border-slate-800 p-2">
          {/* Step 1: Call Stack */}
          <rect x="16" y="22" width="120" height="140" rx="8" fill="#1e293b" stroke="#6366f1" strokeWidth="2" />
          <text x="76" y="42" textAnchor="middle" fill="#a5b4fc" fontSize="11" fontWeight="bold">1. CALL STACK</text>
          <rect x="28" y="54" width="96" height="24" rx="4" fill="#4f46e5" />
          <text x="76" y="70" textAnchor="middle" fill="#fff" fontSize="10" fontFamily="monospace">console.log(4)</text>
          <rect x="28" y="84" width="96" height="24" rx="4" fill="#4f46e5" />
          <text x="76" y="100" textAnchor="middle" fill="#fff" fontSize="10" fontFamily="monospace">console.log(1)</text>
          <text x="76" y="132" textAnchor="middle" fill="#94a3b8" fontSize="9.5">Синхронный код</text>
          <text x="76" y="146" textAnchor="middle" fill="#94a3b8" fontSize="9.5">(LIFO — первым)</text>

          {/* Arrow 1 -> 2 */}
          <path d="M 140 90 L 166 90" stroke="#10b981" strokeWidth="2.5" markerEnd="url(#arrow)" />

          {/* Step 2: Microtasks */}
          <rect x="170" y="22" width="130" height="140" rx="8" fill="#1e293b" stroke="#10b981" strokeWidth="2" />
          <text x="235" y="42" textAnchor="middle" fill="#34d399" fontSize="11" fontWeight="bold">2. MICROTASKS</text>
          <rect x="182" y="56" width="106" height="26" rx="4" fill="#065f46" stroke="#10b981" />
          <text x="235" y="73" textAnchor="middle" fill="#ecfdf5" fontSize="10" fontFamily="monospace">Promise.then()</text>
          <rect x="182" y="88" width="106" height="26" rx="4" fill="#065f46" stroke="#10b981" />
          <text x="235" y="105" textAnchor="middle" fill="#ecfdf5" fontSize="10" fontFamily="monospace">queueMicrotask</text>
          <text x="235" y="134" textAnchor="middle" fill="#6ee7b7" fontSize="9.5" fontWeight="bold">Выполняются ВСЕ</text>
          <text x="235" y="148" textAnchor="middle" fill="#6ee7b7" fontSize="9.5">до рендера!</text>

          {/* Arrow 2 -> 3 */}
          <path d="M 304 90 L 328 90" stroke="#f59e0b" strokeWidth="2.5" />

          {/* Step 3: Macrotasks */}
          <rect x="332" y="22" width="114" height="140" rx="8" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
          <text x="389" y="42" textAnchor="middle" fill="#fbbf24" fontSize="11" fontWeight="bold">3. MACROTASKS</text>
          <rect x="342" y="56" width="94" height="26" rx="4" fill="#78350f" stroke="#f59e0b" />
          <text x="389" y="73" textAnchor="middle" fill="#fef3c7" fontSize="10" fontFamily="monospace">setTimeout</text>
          <rect x="342" y="88" width="94" height="26" rx="4" fill="#78350f" stroke="#f59e0b" />
          <text x="389" y="105" textAnchor="middle" fill="#fef3c7" fontSize="10" fontFamily="monospace">DOM Events</text>
          <text x="389" y="134" textAnchor="middle" fill="#fde68a" fontSize="9.5">Берется ПО ОДНОЙ</text>
          <text x="389" y="148" textAnchor="middle" fill="#fde68a" fontSize="9.5">за 1 тик цикла</text>
        </svg>
      );

    case 'closure':
      return (
        <svg viewBox="0 0 460 155" className="w-full h-auto rounded-xl bg-slate-950/90 border border-slate-800 p-2">
          <rect x="20" y="14" width="420" height="128" rx="10" fill="#1e293b" stroke="#6366f1" strokeDasharray="4,4" strokeWidth="1.5" />
          <text x="34" y="34" fill="#a5b4fc" fontSize="11" fontWeight="bold" fontFamily="monospace">Lexical Environment: createCounter() [Завершена]</text>
          <rect x="36" y="48" width="160" height="76" rx="8" fill="#0f172a" stroke="#10b981" strokeWidth="2" />
          <text x="116" y="70" textAnchor="middle" fill="#34d399" fontSize="11" fontWeight="bold">Environment Record</text>
          <text x="116" y="92" textAnchor="middle" fill="#ffffff" fontSize="12" fontFamily="monospace">let count = 2;</text>
          <text x="116" y="110" textAnchor="middle" fill="#94a3b8" fontSize="9.5">Не удаляется GC!</text>

          <path d="M 255 86 L 202 86" stroke="#f59e0b" strokeWidth="2.5" />
          <text x="228" y="78" textAnchor="middle" fill="#fbbf24" fontSize="9" fontWeight="bold">[[Env]]</text>

          <rect x="258" y="48" width="166" height="76" rx="8" fill="#312e81" stroke="#818cf8" strokeWidth="2" />
          <text x="341" y="70" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold">Функция nextId()</text>
          <text x="341" y="90" textAnchor="middle" fill="#c7d2fe" fontSize="10" fontFamily="monospace">return ++count;</text>
          <text x="341" y="110" textAnchor="middle" fill="#a5b4fc" fontSize="9.5">Читает и меняет count</text>
        </svg>
      );

    case 'virtual-dom':
      return (
        <svg viewBox="0 0 460 160" className="w-full h-auto rounded-xl bg-slate-950/90 border border-slate-800 p-2">
          <rect x="18" y="20" width="120" height="120" rx="8" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
          <text x="78" y="40" textAnchor="middle" fill="#cbd5e1" fontSize="10.5" fontWeight="bold">Old Virtual DOM</text>
          <circle cx="78" cy="64" r="10" fill="#475569" />
          <circle cx="50" cy="102" r="10" fill="#475569" />
          <circle cx="106" cy="102" r="10" fill="#475569" />
          <line x1="78" y1="74" x2="50" y2="92" stroke="#64748b" strokeWidth="2" />
          <line x1="78" y1="74" x2="106" y2="92" stroke="#64748b" strokeWidth="2" />

          <text x="155" y="84" textAnchor="middle" fill="#818cf8" fontSize="11" fontWeight="bold">Diffing</text>
          <path d="M 142 92 L 168 92" stroke="#818cf8" strokeWidth="2" />

          <rect x="172" y="20" width="120" height="120" rx="8" fill="#1e293b" stroke="#6366f1" strokeWidth="2" />
          <text x="232" y="40" textAnchor="middle" fill="#a5b4fc" fontSize="10.5" fontWeight="bold">New Virtual DOM</text>
          <circle cx="232" cy="64" r="10" fill="#475569" />
          <circle cx="204" cy="102" r="10" fill="#475569" />
          <circle cx="260" cy="102" r="12" fill="#f59e0b" />
          <text x="260" y="128" textAnchor="middle" fill="#fbbf24" fontSize="9" fontWeight="bold">Изменен!</text>
          <line x1="232" y1="74" x2="204" y2="92" stroke="#64748b" strokeWidth="2" />
          <line x1="232" y1="74" x2="260" y2="90" stroke="#f59e0b" strokeWidth="2" />

          <text x="309" y="84" textAnchor="middle" fill="#10b981" fontSize="10" fontWeight="bold">Patch</text>
          <path d="M 296 92 L 322 92" stroke="#10b981" strokeWidth="2" />

          <rect x="326" y="20" width="118" height="120" rx="8" fill="#064e3b" stroke="#10b981" strokeWidth="2" />
          <text x="385" y="40" textAnchor="middle" fill="#6ee7b7" fontSize="10.5" fontWeight="bold">Real Browser DOM</text>
          <circle cx="385" cy="64" r="10" fill="#047857" />
          <circle cx="357" cy="102" r="10" fill="#047857" />
          <circle cx="413" cy="102" r="12" fill="#10b981" stroke="#fff" strokeWidth="1.5" />
          <text x="385" y="128" textAnchor="middle" fill="#ecfdf5" fontSize="9">Точечный апдейт</text>
        </svg>
      );

    case 'sql-joins':
      return (
        <svg viewBox="0 0 460 155" className="w-full h-auto rounded-xl bg-slate-950/90 border border-slate-800 p-2">
          {/* INNER JOIN */}
          <rect x="16" y="16" width="204" height="124" rx="8" fill="#1e293b" stroke="#475569" />
          <text x="118" y="34" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="bold">INNER JOIN (Только совпадения)</text>
          <circle cx="96" cy="82" r="34" fill="#334155" fillOpacity="0.6" stroke="#94a3b8" strokeWidth="1.5" />
          <circle cx="140" cy="82" r="34" fill="#334155" fillOpacity="0.6" stroke="#94a3b8" strokeWidth="1.5" />
          <path d="M 118 55 A 34 34 0 0 1 118 109 A 34 34 0 0 1 118 55" fill="#10b981" />
          <text x="78" y="85" textAnchor="middle" fill="#cbd5e1" fontSize="9">Clients</text>
          <text x="158" y="85" textAnchor="middle" fill="#cbd5e1" fontSize="9">Deals</text>
          <text x="118" y="130" textAnchor="middle" fill="#6ee7b7" fontSize="9.5">Клиенты с сделками</text>

          {/* LEFT JOIN */}
          <rect x="240" y="16" width="204" height="124" rx="8" fill="#1e293b" stroke="#6366f1" />
          <text x="342" y="34" textAnchor="middle" fill="#a5b4fc" fontSize="11" fontWeight="bold">LEFT JOIN (Все слева + совпад.)</text>
          <circle cx="320" cy="82" r="34" fill="#6366f1" fillOpacity="0.85" stroke="#a5b4fc" strokeWidth="1.5" />
          <circle cx="364" cy="82" r="34" fill="#334155" fillOpacity="0.5" stroke="#94a3b8" strokeWidth="1.5" />
          <path d="M 342 55 A 34 34 0 0 1 342 109 A 34 34 0 0 1 342 55" fill="#818cf8" />
          <text x="308" y="85" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="bold">Clients</text>
          <text x="382" y="85" textAnchor="middle" fill="#cbd5e1" fontSize="9">Deals</text>
          <text x="342" y="130" textAnchor="middle" fill="#c7d2fe" fontSize="9.5">Все клиенты (даже без сделок)</text>
        </svg>
      );

    case 'jwt-auth':
      return (
        <svg viewBox="0 0 460 155" className="w-full h-auto rounded-xl bg-slate-950/90 border border-slate-800 p-2">
          <rect x="20" y="25" width="130" height="105" rx="8" fill="#1e293b" stroke="#6366f1" strokeWidth="2" />
          <text x="85" y="48" textAnchor="middle" fill="#a5b4fc" fontSize="11" fontWeight="bold">React Frontend</text>
          <rect x="30" y="60" width="110" height="24" rx="4" fill="#312e81" />
          <text x="85" y="76" textAnchor="middle" fill="#e0e7ff" fontSize="9.5">Memory: Access JWT</text>
          <rect x="30" y="92" width="110" height="24" rx="4" fill="#064e3b" />
          <text x="85" y="108" textAnchor="middle" fill="#a7f3d0" fontSize="9.5">HttpOnly: Refresh</text>

          <path d="M 155 55 L 305 55" stroke="#10b981" strokeWidth="2" />
          <text x="230" y="48" textAnchor="middle" fill="#34d399" fontSize="9.5" fontFamily="monospace">Bearer Access (15m)</text>

          <path d="M 305 82 L 155 82" stroke="#f59e0b" strokeWidth="2" strokeDasharray="4,3" />
          <text x="230" y="76" textAnchor="middle" fill="#fbbf24" fontSize="9.5" fontFamily="monospace">401 Token Expired</text>

          <path d="M 155 110 L 305 110" stroke="#818cf8" strokeWidth="2" />
          <text x="230" y="104" textAnchor="middle" fill="#a5b4fc" fontSize="9.5" fontFamily="monospace">POST /refresh + Cookie</text>

          <rect x="310" y="25" width="130" height="105" rx="8" fill="#1e293b" stroke="#10b981" strokeWidth="2" />
          <text x="375" y="48" textAnchor="middle" fill="#34d399" fontSize="11" fontWeight="bold">CRM Backend API</text>
          <text x="375" y="76" textAnchor="middle" fill="#cbd5e1" fontSize="9.5">Проверка подписи JWT</text>
          <text x="375" y="102" textAnchor="middle" fill="#6ee7b7" fontSize="9.5">Выдача новой пары</text>
        </svg>
      );

    case 'crm-pipeline':
      return (
        <svg viewBox="0 0 460 155" className="w-full h-auto rounded-xl bg-slate-950/90 border border-slate-800 p-2">
          <text x="230" y="20" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="bold">Kanban Воронка + Optimistic UI + Audit Log</text>
          {[
            { title: '1. Новый лид', color: '#6366f1', x: 16, card: 'ООО Альфа • 120к' },
            { title: '2. Переговоры', color: '#f59e0b', x: 166, card: 'ИП Ковалев • 85к' },
            { title: '3. Оплата (Won)', color: '#10b981', x: 316, card: 'ЗАО Вектор • 450к' }
          ].map((col, i) => (
            <g key={i}>
              <rect x={col.x} y="32" width="128" height="108" rx="8" fill="#1e293b" stroke={col.color} strokeWidth="1.5" />
              <text x={col.x + 64} y="50" textAnchor="middle" fill={col.color} fontSize="10" fontWeight="bold">{col.title}</text>
              <rect x={col.x + 8} y="60" width="112" height="32" rx="5" fill="#0f172a" stroke="#334155" />
              <text x={col.x + 64} y="80" textAnchor="middle" fill="#f8fafc" fontSize="9.5">{col.card}</text>
              <text x={col.x + 64} y="114" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">stage_id = {i + 1}</text>
              <text x={col.x + 64} y="128" textAnchor="middle" fill="#64748b" fontSize="8.5">deleted_at: NULL</text>
            </g>
          ))}
          <path d="M 284 76 L 322 76" stroke="#10b981" strokeWidth="2.5" />
        </svg>
      );

    case 'docker-multistage':
      return (
        <svg viewBox="0 0 460 155" className="w-full h-auto rounded-xl bg-slate-950/90 border border-slate-800 p-2">
          <rect x="20" y="22" width="175" height="112" rx="8" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
          <text x="107" y="42" textAnchor="middle" fill="#fbbf24" fontSize="11" fontWeight="bold">Stage 1: BUILDER (~950 MB)</text>
          <text x="107" y="64" textAnchor="middle" fill="#cbd5e1" fontSize="9.5">node:20 + src/*.ts</text>
          <text x="107" y="82" textAnchor="middle" fill="#cbd5e1" fontSize="9.5">node_modules (devDependencies)</text>
          <rect x="42" y="96" width="130" height="24" rx="4" fill="#065f46" stroke="#10b981" />
          <text x="107" y="112" textAnchor="middle" fill="#ecfdf5" fontSize="10" fontWeight="bold">npm run build → /dist</text>

          <path d="M 200 108 L 260 108" stroke="#10b981" strokeWidth="2.5" />
          <text x="230" y="98" textAnchor="middle" fill="#34d399" fontSize="9" fontWeight="bold">COPY /dist</text>

          <rect x="265" y="22" width="175" height="112" rx="8" fill="#0f172a" stroke="#10b981" strokeWidth="2.5" />
          <text x="352" y="42" textAnchor="middle" fill="#34d399" fontSize="11" fontWeight="bold">Stage 2: PROD (~45 MB)</text>
          <text x="352" y="66" textAnchor="middle" fill="#e2e8f0" fontSize="9.5">Чистый nginx:alpine</text>
          <text x="352" y="84" textAnchor="middle" fill="#94a3b8" fontSize="9.5">Без исходников и компиляторов</text>
          <rect x="287" y="96" width="130" height="24" rx="4" fill="#10b981" />
          <text x="352" y="112" textAnchor="middle" fill="#022c22" fontSize="10" fontWeight="bold">Готовый /dist (Быстро!)</text>
        </svg>
      );

    case 'aws-vpc':
    default:
      return (
        <svg viewBox="0 0 460 165" className="w-full h-auto rounded-xl bg-slate-950/90 border border-slate-800 p-2">
          <rect x="14" y="12" width="432" height="142" rx="10" fill="#0f172a" stroke="#38bdf8" strokeDasharray="5,4" strokeWidth="1.5" />
          <text x="26" y="29" fill="#38bdf8" fontSize="10.5" fontWeight="bold">AWS VPC (Изолированная облачная сеть)</text>

          {/* Public Subnet */}
          <rect x="26" y="40" width="122" height="102" rx="8" fill="#1e293b" stroke="#10b981" strokeWidth="1.5" />
          <text x="87" y="57" textAnchor="middle" fill="#34d399" fontSize="10" fontWeight="bold">Public Subnet</text>
          <rect x="38" y="68" width="98" height="40" rx="5" fill="#065f46" />
          <text x="87" y="86" textAnchor="middle" fill="#fff" fontSize="9.5" fontWeight="bold">ALB + CloudFront</text>
          <text x="87" y="100" textAnchor="middle" fill="#a7f3d0" fontSize="8.5">HTTPS :443</text>
          <text x="87" y="128" textAnchor="middle" fill="#94a3b8" fontSize="8.5">Вход из интернета</text>

          <path d="M 150 88 L 172 88" stroke="#10b981" strokeWidth="2" />

          {/* Private Subnet App */}
          <rect x="174" y="40" width="124" height="102" rx="8" fill="#1e293b" stroke="#6366f1" strokeWidth="1.5" />
          <text x="236" y="57" textAnchor="middle" fill="#a5b4fc" fontSize="10" fontWeight="bold">Private Subnet 1</text>
          <rect x="186" y="68" width="100" height="40" rx="5" fill="#312e81" />
          <text x="236" y="86" textAnchor="middle" fill="#fff" fontSize="9.5" fontWeight="bold">ECS / EC2 API</text>
          <text x="236" y="100" textAnchor="middle" fill="#c7d2fe" fontSize="8.5">IAM Role → S3</text>
          <text x="236" y="128" textAnchor="middle" fill="#94a3b8" fontSize="8.5">Скрыт от интернета</text>

          <path d="M 300 88 L 322 88" stroke="#f59e0b" strokeWidth="2" />

          {/* Private Subnet DB */}
          <rect x="324" y="40" width="110" height="102" rx="8" fill="#1e293b" stroke="#f59e0b" strokeWidth="1.5" />
          <text x="379" y="57" textAnchor="middle" fill="#fbbf24" fontSize="10" fontWeight="bold">Private Subnet 2</text>
          <rect x="334" y="68" width="90" height="40" rx="5" fill="#78350f" />
          <text x="379" y="86" textAnchor="middle" fill="#fff" fontSize="9.5" fontWeight="bold">Amazon RDS</text>
          <text x="379" y="100" textAnchor="middle" fill="#fde68a" fontSize="8.5">MySQL Multi-AZ</text>
          <text x="379" y="128" textAnchor="middle" fill="#94a3b8" fontSize="8.5">Только из API SG</text>
        </svg>
      );
  }
};

/**
 * ============================================================================
 * КАТЕГОРИИ И ИКОНКИ
 * ============================================================================
 */
const CATEGORIES = [
  { id: 'ALL', label: 'Все темы', icon: Layers },
  { id: 'HTML/CSS', label: 'HTML & CSS', icon: Layout },
  { id: 'JavaScript', label: 'JavaScript', icon: Code2 },
  { id: 'React', label: 'React', icon: Cpu },
  { id: 'SQL & MySQL', label: 'SQL & MySQL', icon: Database },
  { id: 'TypeScript & API', label: 'TypeScript & API', icon: Server },
  { id: 'CRM Архитектура', label: 'CRM Архитектура', icon: BriefcaseIcon },
  { id: 'Docker', label: 'Docker', icon: Box },
  { id: 'AWS', label: 'AWS Облако', icon: Cloud },
  { id: 'coding', label: 'Задачки', icon: Code2 }
];

function BriefcaseIcon(props) {
  return <Award {...props} />;
}

const RANKS = [
  { minXp: 0, title: 'Trainee Developer', badge: '🌱 Стажер' },
  { minXp: 150, title: 'Junior Full-Stack', badge: '🚀 Junior Dev' },
  { minXp: 400, title: 'Middle CRM Engineer', badge: '⚡ Middle Dev' },
  { minXp: 800, title: 'Senior CRM Architect', badge: '👑 Senior Architect' }
];

/**
 * ============================================================================
 * ГЛАВНЫЙ КОМПОНЕНТ ПРИЛОЖЕНИЯ (App)
 * ============================================================================
 */
export default function App() {
  // Состояния фильтрации и игровых режимов
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [gameMode, setGameMode] = useState('quiz'); // 'quiz' | 'flashcard' | 'blitz'
  const [onlyMistakes, setOnlyMistakes] = useState(false);

  // Прогресс пользователя (синхронизируется с localStorage)
  const [xp, setXp] = useState(() => Number(localStorage.getItem('crm_quest_xp')) || 0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(() => Number(localStorage.getItem('crm_quest_best_streak')) || 0);
  const [masteredIds, setMasteredIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('crm_quest_mastered')) || [];
    } catch {
      return [];
    }
  });
  const [mistakeIds, setMistakeIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('crm_quest_mistakes')) || [];
    } catch {
      return [];
    }
  });

  // Состояния текущей карточки
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isCardFlipped, setIsCardFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [shuffledOptions, setShuffledOptions] = useState([]);
  const [timeLeft, setTimeLeft] = useState(25);
  const [celebrateBanner, setCelebrateBanner] = useState(false);

  // Сохранение прогресса в localStorage
  useEffect(() => {
    localStorage.setItem('crm_quest_xp', String(xp));
    localStorage.setItem('crm_quest_best_streak', String(bestStreak));
    localStorage.setItem('crm_quest_mastered', JSON.stringify(masteredIds));
    localStorage.setItem('crm_quest_mistakes', JSON.stringify(mistakeIds));
  }, [xp, bestStreak, masteredIds, mistakeIds]);

  // Отфильтрованный список вопросов
  const filteredQuestions = useMemo(() => {
    return QUESTIONS_DB.filter((q) => {
      const matchCat = selectedCategory === 'ALL' || q.category === selectedCategory;
      const matchMistake = !onlyMistakes || mistakeIds.includes(q.id);
      const query = searchQuery.trim().toLowerCase();
      const matchSearch =
        !query ||
        q.question.toLowerCase().includes(query) ||
        q.explanation.toLowerCase().includes(query) ||
        q.category.toLowerCase().includes(query);
      return matchCat && matchMistake && matchSearch;
    });
  }, [selectedCategory, onlyMistakes, mistakeIds, searchQuery]);

  const currentQuestion = filteredQuestions[currentIndex] || null;

  // Перемешивание вариантов ответа при смене вопроса
  useEffect(() => {
    if (!currentQuestion) return;
    const mapped = currentQuestion.options.map((text, idx) => ({
      text,
      isCorrect: idx === currentQuestion.correctIndex
    }));
    // Алгоритм Фишера-Йейтса для перемешивания кнопок
    for (let i = mapped.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [mapped[i], mapped[j]] = [mapped[j], mapped[i]];
    }
    setShuffledOptions(mapped);
    setSelectedOption(null);
    setIsCardFlipped(false);
    setShowHint(false);
    setTimeLeft(25);
  }, [currentQuestion]);

  // Таймер для режима Блиц-экзамена
  useEffect(() => {
    if (gameMode !== 'blitz' || !currentQuestion || selectedOption !== null) return;
    if (timeLeft <= 0) {
      // Время вышло — засчитываем как пропуск/ошибку
      setSelectedOption(-1);
      setStreak(0);
      if (!mistakeIds.includes(currentQuestion.id)) {
        setMistakeIds((prev) => [...prev, currentQuestion.id]);
      }
      return;
    }
    const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, [gameMode, currentQuestion, selectedOption, timeLeft, mistakeIds]);

  // Обработка выбора варианта ответа
  const handleSelectOption = useCallback(
    (optIndex) => {
      if (selectedOption !== null || !currentQuestion) return;
      setSelectedOption(optIndex);
      const chosen = shuffledOptions[optIndex];
      if (chosen?.isCorrect) {
        const nextStreak = streak + 1;
        const bonus = Math.min(nextStreak * 5, 25);
        setXp((prev) => prev + 20 + bonus);
        setStreak(nextStreak);
        if (nextStreak > bestStreak) setBestStreak(nextStreak);
        if (nextStreak > 0 && nextStreak % 5 === 0) {
          setCelebrateBanner(true);
          setTimeout(() => setCelebrateBanner(false), 3000);
        }
        if (!masteredIds.includes(currentQuestion.id)) {
          setMasteredIds((prev) => [...prev, currentQuestion.id]);
        }
        setMistakeIds((prev) => prev.filter((id) => id !== currentQuestion.id));
      } else {
        setStreak(0);
        if (!mistakeIds.includes(currentQuestion.id)) {
          setMistakeIds((prev) => [...prev, currentQuestion.id]);
        }
      }
    },
    [selectedOption, currentQuestion, shuffledOptions, streak, bestStreak, masteredIds, mistakeIds]
  );

  // Самооценка в режиме флеш-карточек
  const handleFlashcardRate = (knewIt) => {
    if (!currentQuestion) return;
    if (knewIt) {
      setXp((prev) => prev + 15);
      setStreak((s) => s + 1);
      if (!masteredIds.includes(currentQuestion.id)) {
        setMasteredIds((prev) => [...prev, currentQuestion.id]);
      }
      setMistakeIds((prev) => prev.filter((id) => id !== currentQuestion.id));
    } else {
      setStreak(0);
      if (!mistakeIds.includes(currentQuestion.id)) {
        setMistakeIds((prev) => [...prev, currentQuestion.id]);
      }
    }
    handleNext();
  };

  // Навигация между вопросами
  const handleNext = useCallback(() => {
    if (filteredQuestions.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % filteredQuestions.length);
  }, [filteredQuestions.length]);

  const handlePrev = useCallback(() => {
    if (filteredQuestions.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + filteredQuestions.length) % filteredQuestions.length);
  }, [filteredQuestions.length]);

  const handleRandomQuestion = () => {
    if (filteredQuestions.length <= 1) return;
    let nextIdx = currentIndex;
    while (nextIdx === currentIndex) {
      nextIdx = Math.floor(Math.random() * filteredQuestions.length);
    }
    setCurrentIndex(nextIdx);
  };

  // Управление с клавиатуры (1-4 для ответа, Space/Enter для следующего вопроса)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (document.activeElement?.tagName === 'INPUT') return;
      if (['1', '2', '3', '4'].includes(e.key) && gameMode !== 'flashcard' && selectedOption === null) {
        const idx = Number(e.key) - 1;
        if (shuffledOptions[idx]) {
          e.preventDefault();
          handleSelectOption(idx);
        }
      } else if ((e.key === 'Enter' || e.key === ' ') && (selectedOption !== null || isCardFlipped)) {
        e.preventDefault();
        handleNext();
      } else if (e.key === ' ' && gameMode === 'flashcard' && !isCardFlipped) {
        e.preventDefault();
        setIsCardFlipped(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameMode, selectedOption, isCardFlipped, shuffledOptions, handleSelectOption, handleNext]);

  // Текущий ранг разработчика
  const currentRank = useMemo(() => {
    return [...RANKS].reverse().find((r) => xp >= r.minXp) || RANKS[0];
  }, [xp]);

  const resetProgress = () => {
    setXp(0);
    setStreak(0);
    setMasteredIds([]);
    setMistakeIds([]);
    setCurrentIndex(0);
    setSelectedOption(null);
  };

  const isAnswered = gameMode === 'flashcard' ? isCardFlipped : selectedOption !== null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500/30 selection:text-indigo-200 pb-12">
      {/* Баннер при комбо-серии 5+ правильных ответов */}
      {celebrateBanner && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-gradient-to-r from-emerald-500 via-teal-500 to-indigo-500 text-white px-6 py-3 rounded-2xl shadow-2xl shadow-emerald-500/30 flex items-center gap-3 animate-bounce">
          <Sparkles className="w-5 h-5" />
          <span className="font-bold text-sm sm:text-base">
            Комбо x{streak}! Отличный темп подготовки к собеседованию!
          </span>
        </div>
      )}

      {/* ==================== ВЕРХНИЙ ХЕДЕР И ГЕЙМИФИКАЦИЯ ==================== */}
      <header className="border-b border-slate-800/80 bg-slate-900/70 backdrop-blur-xl sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          {/* Логотип и название */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-emerald-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold tracking-tight bg-gradient-to-r from-white via-indigo-200 to-emerald-200 bg-clip-text text-transparent">
                FirstPass
              </h1>
              <p className="text-xs text-slate-400">
                Интерактивный тренажер собеседований • {QUESTIONS_DB.length} вопросов с разбором
              </p>
            </div>
          </div>

          {/* Панель статистики (Уровень, XP, Streak, Изучено) */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="px-3 py-1.5 rounded-xl bg-slate-800/90 border border-slate-700/80 flex items-center gap-2">
              <span className="text-xs font-bold text-indigo-300">{currentRank.badge}</span>
              <span className="text-xs text-slate-400 hidden md:inline">({currentRank.title})</span>
            </div>

            <div className="px-3 py-1.5 rounded-xl bg-slate-800/90 border border-slate-700/80 flex items-center gap-1.5" title="Очки опыта">
              <Trophy className="w-4 h-4 text-amber-400" />
              <span className="text-xs sm:text-sm font-bold text-amber-300">{xp} XP</span>
            </div>

            <div className="px-3 py-1.5 rounded-xl bg-slate-800/90 border border-slate-700/80 flex items-center gap-1.5" title="Серия правильных ответов подряд">
              <Flame className={`w-4 h-4 ${streak > 0 ? 'text-orange-500 animate-pulse' : 'text-slate-500'}`} />
              <span className="text-xs sm:text-sm font-bold text-orange-300">{streak}</span>
            </div>

            <div className="px-3 py-1.5 rounded-xl bg-emerald-950/60 border border-emerald-700/50 flex items-center gap-1.5" title="Изучено вопросов">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span className="text-xs sm:text-sm font-bold text-emerald-300">
                {masteredIds.length}/{QUESTIONS_DB.length}
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 space-y-5">
        {/* ==================== ПАНЕЛЬ КАТЕГОРИЙ ==================== */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const count =
              cat.id === 'ALL'
                ? QUESTIONS_DB.length
                : cat.id === 'coding'
                ? CODING_TASKS.length
                : QUESTIONS_DB.filter((q) => q.category === cat.id).length;
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  setSelectedCategory(cat.id);
                  setCurrentIndex(0);
                }}
                className={`shrink-0 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all border ${
                  active
                    ? 'bg-indigo-600 text-white border-indigo-400 shadow-lg shadow-indigo-600/25'
                    : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:border-slate-700 hover:bg-slate-800/80'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{cat.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[11px] ${
                    active ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {selectedCategory === 'coding' ? (
          <CodingLab tasks={CODING_TASKS} />
        ) : (
          <>
        {/* ==================== ПАНЕЛЬ РЕЖИМОВ И ПОИСКА ==================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center bg-slate-900/60 border border-slate-800/90 p-3 rounded-2xl">
          {/* Переключатель режимов игры */}
          <div className="lg:col-span-5 flex flex-wrap gap-1.5">
            <button
              onClick={() => setGameMode('quiz')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                gameMode === 'quiz'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                  : 'bg-slate-800/70 text-slate-400 hover:text-slate-200'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Викторина (4 варианта)
            </button>
            <button
              onClick={() => setGameMode('flashcard')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                gameMode === 'flashcard'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                  : 'bg-slate-800/70 text-slate-400 hover:text-slate-200'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Флеш-карточки
            </button>
            <button
              onClick={() => setGameMode('blitz')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                gameMode === 'blitz'
                  ? 'bg-amber-600 text-white shadow-md shadow-amber-600/20'
                  : 'bg-slate-800/70 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Timer className="w-3.5 h-3.5" />
              Блиц (25 сек)
            </button>
          </div>

          {/* Поиск по базе */}
          <div className="lg:col-span-4 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentIndex(0);
              }}
              placeholder="Поиск: Event Loop, JOIN, JWT, Soft Delete..."
              className="w-full bg-slate-950/90 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Фильтр ошибок и сброс */}
          <div className="lg:col-span-3 flex items-center justify-end gap-2">
            <button
              onClick={() => {
                setOnlyMistakes((v) => !v);
                setCurrentIndex(0);
              }}
              className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                onlyMistakes
                  ? 'bg-rose-950/80 border-rose-500/60 text-rose-200'
                  : 'bg-slate-800/70 border-slate-700/70 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
              Ошибки ({mistakeIds.length})
            </button>

            <button
              onClick={resetProgress}
              title="Сбросить прогресс"
              className="p-2 rounded-xl bg-slate-800/70 border border-slate-700/70 text-slate-400 hover:text-rose-300 hover:border-rose-500/40 transition-all"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ==================== ОСНОВНОЕ ИГРОВОЕ ПОЛЕ (SPLIT-VIEW) ==================== */}
        {!currentQuestion ? (
          <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-12 text-center space-y-4">
            <Sparkles className="w-12 h-12 text-indigo-400 mx-auto" />
            <h2 className="text-xl font-bold text-white">
              {onlyMistakes
                ? 'У вас нет неразобранных ошибок в этой категории!'
                : 'По вашему поисковому запросу вопросы не найдены'}
            </h2>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              Сбросьте фильтр ошибок или выберите другую категорию сверху, чтобы продолжить тренировку.
            </p>
            <button
              onClick={() => {
                setOnlyMistakes(false);
                setSearchQuery('');
                setSelectedCategory('ALL');
              }}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-all"
            >
              Показать все вопросы
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* ==================== ЛЕВАЯ ПАНЕЛЬ: КАРТОЧКА ВОПРОСА ==================== */}
            <div className="lg:col-span-5 bg-gradient-to-b from-slate-900 to-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                {/* Метаданные вопроса */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-lg bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-bold">
                      {currentQuestion.category}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                        currentQuestion.difficulty === 'Junior'
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                          : currentQuestion.difficulty === 'Middle'
                          ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                          : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                      }`}
                    >
                      {currentQuestion.difficulty}
                    </span>
                  </div>

                  <span className="text-xs font-mono text-slate-400 bg-slate-800/80 px-2.5 py-1 rounded-lg">
                    Вопрос {currentIndex + 1} из {filteredQuestions.length}
                  </span>
                </div>

                {/* Таймер в блиц-режиме */}
                {gameMode === 'blitz' && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-amber-300 flex items-center gap-1">
                        <Timer className="w-3.5 h-3.5" /> Осталось времени:
                      </span>
                      <span className={timeLeft <= 7 ? 'text-rose-400 font-bold' : 'text-slate-300'}>
                        {timeLeft} сек
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-1000 ${
                          timeLeft <= 7 ? 'bg-rose-500' : 'bg-amber-500'
                        }`}
                        style={{ width: `${(timeLeft / 25) * 100}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Текст вопроса */}
                <div className="pt-1">
                  <h2 className="text-lg sm:text-xl font-bold text-white leading-relaxed">
                    {currentQuestion.question}
                  </h2>
                </div>

                {/* Кнопка и блок подсказки */}
                <div>
                  {!showHint ? (
                    <button
                      onClick={() => setShowHint(true)}
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-semibold transition-all"
                    >
                      <Lightbulb className="w-4 h-4" />
                      Показать подсказку-наводку
                    </button>
                  ) : (
                    <div className="p-3.5 rounded-2xl bg-amber-950/30 border border-amber-500/30 text-amber-200/90 text-xs sm:text-sm flex items-start gap-2.5">
                      <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <span>{currentQuestion.hint}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Нижняя навигация по карточкам */}
              <div className="pt-4 border-t border-slate-800/80 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <button
                    onClick={handlePrev}
                    className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-semibold flex items-center gap-1 transition-all"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Назад
                  </button>

                  <button
                    onClick={handleRandomQuestion}
                    className="px-3.5 py-2.5 rounded-xl bg-slate-800/80 hover:bg-indigo-600/30 border border-slate-700 hover:border-indigo-500/50 text-indigo-300 text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-all"
                    title="Случайный вопрос из выбранной темы"
                  >
                    <Shuffle className="w-4 h-4" />
                    Случайный
                  </button>

                  <button
                    onClick={handleNext}
                    className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold flex items-center gap-1 shadow-lg shadow-indigo-600/25 transition-all"
                  >
                    Дальше
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="hidden sm:flex items-center justify-center gap-2 text-[11px] text-slate-500">
                  <Keyboard className="w-3.5 h-3.5" />
                  <span>Клавиши 1–4 для выбора ответа • Пробел / Enter — следующий вопрос</span>
                </div>
              </div>
            </div>

            {/* ==================== ПРАВАЯ ПАНЕЛЬ: ВАРИАНТЫ ОТВЕТА + ГЛУБОКИЙ РАЗБОР ==================== */}
            <div className="lg:col-span-7 space-y-5">
              {/* Режим 1 и 3: Викторина / Блиц с 4 вариантами */}
              {gameMode !== 'flashcard' ? (
                <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 sm:p-6 space-y-3 shadow-xl">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Выберите правильный вариант ответа:
                    </span>
                    {masteredIds.includes(currentQuestion.id) && (
                      <span className="text-xs text-emerald-400 flex items-center gap-1 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Изучено
                      </span>
                    )}
                  </div>

                  <div className="space-y-3">
                    {shuffledOptions.map((opt, idx) => {
                      const isChosen = selectedOption === idx;
                      const showResult = selectedOption !== null;
                      let cardStyle =
                        'bg-slate-950/70 border-slate-800 hover:border-indigo-500/60 hover:bg-slate-800/60 text-slate-200';

                      if (showResult) {
                        if (opt.isCorrect) {
                          cardStyle =
                            'bg-emerald-950/50 border-emerald-500 text-emerald-100 shadow-lg shadow-emerald-950/50';
                        } else if (isChosen && !opt.isCorrect) {
                          cardStyle =
                            'bg-rose-950/50 border-rose-500 text-rose-100 shadow-lg shadow-rose-950/50';
                        } else {
                          cardStyle = 'bg-slate-950/40 border-slate-800/50 text-slate-500 opacity-60';
                        }
                      }

                      return (
                        <button
                          key={idx}
                          disabled={showResult}
                          onClick={() => handleSelectOption(idx)}
                          className={`w-full text-left p-4 rounded-2xl border transition-all flex items-start gap-3.5 ${cardStyle}`}
                        >
                          <span
                            className={`w-7 h-7 rounded-lg shrink-0 flex items-center justify-center text-xs font-bold border ${
                              showResult && opt.isCorrect
                                ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                                : showResult && isChosen && !opt.isCorrect
                                ? 'bg-rose-500 text-white border-rose-400'
                                : 'bg-slate-800 text-slate-300 border-slate-700'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <span className="text-sm sm:text-[15px] leading-snug flex-1 pt-0.5">
                            {opt.text}
                          </span>
                          {showResult && opt.isCorrect && (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                          )}
                          {showResult && isChosen && !opt.isCorrect && (
                            <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                /* Режим 2: Флеш-карточка для самопроверки */
                <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl">
                  {!isCardFlipped ? (
                    <div className="py-10 text-center space-y-5">
                      <div className="w-14 h-14 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center mx-auto">
                        <Eye className="w-7 h-7 text-indigo-400" />
                      </div>
                      <div className="space-y-2 max-w-md mx-auto">
                        <h3 className="text-lg font-bold text-white">
                          Попробуйте сформулировать ответ вслух
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-400">
                          Как бы вы ответили тимлиду на собеседовании? Нажмите кнопку ниже, чтобы свериться с эталоном и схемой.
                        </p>
                      </div>
                      <button
                        onClick={() => setIsCardFlipped(true)}
                        className="px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/25 transition-all"
                      >
                        Перевернуть карточку и показать ответ
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/40">
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 block mb-1">
                          Краткий эталонный ответ:
                        </span>
                        <p className="text-sm sm:text-base font-semibold text-emerald-100">
                          {currentQuestion.options[currentQuestion.correctIndex]}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                        <span className="text-xs text-slate-400">Насколько уверенно вы знали ответ?</span>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleFlashcardRate(false)}
                            className="px-4 py-2 rounded-xl bg-rose-950/70 hover:bg-rose-900/80 border border-rose-500/40 text-rose-200 text-xs font-bold transition-all"
                          >
                            Повторить позже
                          </button>
                          <button
                            onClick={() => handleFlashcardRate(true)}
                            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition-all"
                          >
                            Знаю уверенно (+15 XP)
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ==================== БЛОК ГЛУБОКОГО РАЗБОРА (ПОЯВЛЯЕТСЯ ПОСЛЕ ОТВЕТА) ==================== */}
              {isAnswered && (
                <div className="bg-slate-900/90 border border-indigo-500/30 rounded-3xl p-5 sm:p-6 space-y-5 shadow-2xl animate-fadeIn">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h3 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
                      <BookOpen className="w-5 h-5 text-indigo-400" />
                      Глубокий разбор и шпаргалка
                    </h3>
                    <button
                      onClick={handleNext}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 transition-all"
                    >
                      Следующий вопрос <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Подробное объяснение */}
                  <div className="space-y-2">
                    <p className="text-sm sm:text-[15px] text-slate-200 leading-relaxed">
                      {currentQuestion.explanation}
                    </p>
                  </div>

                  {/* Визуальная SVG-схема / Иллюстрация */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5" /> Визуальная схема для запоминания:
                    </span>
                    <ConceptDiagram type={currentQuestion.diagramType} />
                  </div>

                  {/* Практический пример кода */}
                  {currentQuestion.codeExample && (
                    <div className="space-y-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                        <Code2 className="w-3.5 h-3.5" /> Практический пример из CRM-разработки:
                      </span>
                      <pre className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-xs sm:text-[13px] font-mono text-slate-200 overflow-x-auto leading-relaxed">
                        <code>{currentQuestion.codeExample}</code>
                      </pre>
                    </div>
                  )}

                  {/* Ссылки на официальную документацию на русском языке */}
                  {currentQuestion.docsLinks && currentQuestion.docsLinks.length > 0 && (
                    <div className="pt-2 border-t border-slate-800/80 space-y-2.5">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                        Официальная документация и материалы (RU):
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {currentQuestion.docsLinks.map((link, idx) => (
                          <a
                            key={idx}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800/90 hover:bg-indigo-600/20 border border-slate-700 hover:border-indigo-500/50 text-indigo-300 hover:text-indigo-200 text-xs font-semibold transition-all"
                          >
                            <span>{link.title}</span>
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
          </>
        )}
      </main>
    </div>
  );
}
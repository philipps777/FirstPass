import type { SvgName } from '../content';

/** Нарисованные вручную схемы. Они всегда на тёмной подложке, как блоки кода. */
export const StaticDiagram = ({ type }: { type: SvgName }) => {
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

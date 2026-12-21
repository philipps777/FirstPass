import type { ExtraMap } from './types.ts';
import { compare, flow, loop, reactDocs, svg, tree } from './helpers.ts';

export const react: ExtraMap = {
  'react-01': {
    level: 'Junior',
    correct: 'Чтобы сравнить старое и новое описание UI и изменить в DOM только отличия',
    distractors: [
      'Чтобы хранить копию страницы на сервере и отдавать её при плохом соединении',
      'Чтобы изолировать стили компонента и не дать им повлиять на другие блоки',
      'Чтобы при каждом изменении состояния заново создавать весь DOM страницы',
    ],
    whyWrong: [
      'Virtual DOM живёт в памяти браузера, с сервером он не связан.',
      'Изоляцией стилей занимается Shadow DOM.',
      'Наоборот: он нужен, чтобы не пересоздавать всё.',
    ],
    hint: 'Черновик, который сверяют с чистовиком.',
    commonMistake: 'Утверждать, что Virtual DOM быстрее прямой работы с DOM. Он даёт удобную модель при достаточной скорости.',
    interviewPitch: 'Это описание интерфейса обычными объектами. React сравнивает два описания и вносит в DOM только разницу. Главная польза — я пишу декларативно.',
    visual: svg('virtual-dom'),
    docsUrl: [reactDocs('learn/render-and-commit')],
    codeExample: `<DealCard title="Альфа" />
// примерно такой объект:
// { type: DealCard, props: { title: 'Альфа' } }`,
  },
  'react-02': {
    level: 'Middle',
    correct: 'Virtual DOM — описание UI в памяти, Shadow DOM — изоляция разметки и стилей в браузере',
    distractors: [
      'Virtual DOM — изоляция разметки и стилей в браузере, Shadow DOM — описание UI в памяти',
      'Virtual DOM — старая версия механизма React, Shadow DOM — новая, она пришла ему на смену',
      'Virtual DOM работает на клиенте, Shadow DOM — на сервере при предварительном рендеринге',
    ],
    whyWrong: [
      'Определения перепутаны местами.',
      'Shadow DOM — стандарт браузеров, а не часть React.',
      'Shadow DOM — браузерная технология.',
    ],
    hint: 'Один придумали библиотеки, второй — стандарт браузера.',
    commonMistake: 'Считать их конкурентами. Они решают разные задачи и могут работать вместе.',
    interviewPitch: 'Virtual DOM — про обновления, Shadow DOM — про изоляцию. Второй я встречу в веб-компонентах и виджетах для чужих сайтов.',
    visual: compare('|Virtual DOM|Shadow DOM', 'Что это|приём библиотек|стандарт браузера', 'Зачем|обновлять точечно|изолировать стили', 'Где живёт|в памяти JS|внутри реального DOM'),
    docsUrl: ['https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_shadow_DOM'],
    codeExample: `const root = host.attachShadow({ mode: 'open' });
root.innerHTML = '<style>p { color: red }</style><p>Виджет</p>';`,
  },
  'react-03': {
    level: 'Junior',
    correct: 'props приходят от родителя и только читаются, state принадлежит самому компоненту',
    distractors: [
      'props принадлежат самому компоненту, state приходит от родителя и только читается',
      'props хранят данные с сервера, а state — тексты и настройки внешнего вида',
      'props можно менять внутри компонента напрямую, а state меняется только родителем',
    ],
    whyWrong: [
      'Понятия перепутаны местами.',
      'Происхождение данных не определяет, props это или state.',
      'props изнутри не меняют, а state меняет сам компонент через сеттер.',
    ],
    hint: 'Аргументы функции и её внутренняя память.',
    commonMistake: 'Копировать props в state без нужды: при обновлении родителя копия устареет.',
    interviewPitch: 'Props — входные параметры, state — собственная память. Если данные можно вычислить из props, в state их не кладу.',
    visual: compare('|props|state', 'Кто владеет|родитель|компонент', 'Менять изнутри|нельзя|через сеттер', 'Изменение|вызывает рендер|вызывает рендер'),
    docsUrl: [reactDocs('learn/passing-props-to-a-component'), reactDocs('learn/state-a-components-memory')],
    codeExample: `function Deal({ title }) {               // props
  const [open, setOpen] = useState(false); // state
  return <button onClick={() => setOpen(!open)}>{title}</button>;
}`,
  },
  'react-04': {
    level: 'Junior',
    correct: 'Классовый использует this.state и методы жизненного цикла, функциональный — хуки',
    distractors: [
      'Классовый умеет хранить состояние, функциональный — только показывать пропсы',
      'Классовый рендерится на сервере, функциональный работает только в браузере',
      'Классовый быстрее, поэтому функциональный берут лишь для небольших блоков',
    ],
    whyWrong: [
      'Так было до хуков, до версии 16.8.',
      'Оба вида рендерятся и на сервере, и в браузере.',
      'Заметного преимущества в скорости у классов нет.',
    ],
    hint: 'Что изменилось в React 16.8?',
    commonMistake: 'Говорить, что классы удалены. Они работают и до сих пор нужны для Error Boundary.',
    interviewPitch: 'Новый код пишу функциями с хуками: логику проще переиспользовать. Классы встречаю в старом коде и в Error Boundary.',
    visual: compare('|Классовый|Функциональный', 'Состояние|this.state|useState', 'Эффекты|componentDidMount и др.|useEffect', 'this|нужен|не нужен', 'Переиспользование|HOC, render props|свои хуки'),
    docsUrl: [reactDocs('reference/react/Component')],
    codeExample: `class A extends React.Component {
  state = { n: 0 };
  render() { return <p>{this.state.n}</p>; }
}
function B() {
  const [n] = useState(0);
  return <p>{n}</p>;
}`,
  },
  'react-05': {
    level: 'Middle',
    correct: 'Монтирование, обновление и размонтирование; их покрывает useEffect с зависимостями и очисткой',
    distractors: [
      'Загрузка, отрисовка и кэширование; их покрывают useMemo, useCallback и React.memo',
      'Создание, чтение и удаление; их покрывают useState, useReducer и useContext',
      'Запрос, ответ и ошибка; их покрывает библиотека запросов, а аналогов на хуках нет',
    ],
    whyWrong: [
      'Это инструменты оптимизации, а не жизненного цикла.',
      'Эти хуки отвечают за данные.',
      'Это стадии запроса к серверу.',
    ],
    hint: 'Появился, изменился, исчез.',
    commonMistake: 'Воспринимать useEffect как «три метода». Это синхронизация с внешней системой при изменении зависимостей.',
    interviewPitch: 'Пустой массив — после появления, массив с зависимостями — при их изменении, return — очистка. Но думаю об эффекте как о синхронизации.',
    visual: flow('Монтирование|useEffect(fn, [])', 'Обновление|useEffect(fn, [id])', 'Очистка|return () => {}', 'Размонтирование|последняя очистка'),
    docsUrl: [reactDocs('learn/lifecycle-of-reactive-effects')],
    codeExample: `useEffect(() => {
  const socket = connect(dealId);     // подключились
  return () => socket.disconnect();   // отключились
}, [dealId]);`,
  },
  'react-06': {
    level: 'Junior',
    correct: 'Вызвать this.setState с объектом или с функцией от предыдущего состояния',
    distractors: [
      'Присвоить новое значение напрямую: this.state.count = this.state.count + 1',
      'Вызвать this.render() вручную сразу после изменения полей объекта state',
      'Вызвать this.props.setState и передать новое значение из родителя вниз',
    ],
    whyWrong: [
      'React не узнает об изменении и не обновит интерфейс.',
      'render вызывает сам React.',
      'setState — метод компонента, в props его нет.',
    ],
    hint: 'Если новое значение зависит от старого, передайте функцию.',
    commonMistake: 'Трижды подряд вызвать setState({ n: this.state.n + 1 }) и ждать +3. Получится +1.',
    interviewPitch: 'Через setState. Когда новое значение зависит от прежнего, передаю функцию, иначе из-за батчинга прочитаю старое.',
    visual: compare('Три вызова подряд|Итог', 'setState({ n: n + 1 })|+1', 'setState(p => ({ n: p.n + 1 }))|+3', 'this.state.n += 1|экран не изменится'),
    docsUrl: [reactDocs('reference/react/Component')],
    codeExample: `this.setState((prev) => ({ count: prev.count + 1 }));`,
  },
  'react-07': {
    level: 'Middle',
    correct: 'React собирает несколько обновлений и выполняет их одним рендером ради скорости',
    distractors: [
      'React отправляет новое состояние на сервер и ждёт подтверждения перед рендером',
      'React хранит состояние в localStorage, а запись туда занимает некоторое время',
      'React запускает сеттер в отдельном потоке, чтобы не блокировать интерфейс',
    ],
    whyWrong: [
      'Состояние живёт в памяти, сервер не участвует.',
      'localStorage React не использует, и он синхронный.',
      'Отдельных потоков нет, обновления лишь откладываются.',
    ],
    hint: 'Официант сначала записывает весь заказ и только потом идёт на кухню.',
    commonMistake: 'Читать state сразу после сеттера: в текущем рендере там старое значение.',
    interviewPitch: 'Это батчинг. В React 18 он работает и в промисах, и в таймерах. Новое значение будет в следующем рендере, поэтому использую форму с функцией.',
    visual: flow('setA(1)|в очередь', 'setB(2)|в очередь', 'Конец обработчика|React берёт очередь', 'Один рендер|a = 1, b = 2'),
    docsUrl: [reactDocs('learn/queueing-a-series-of-state-updates')],
    codeExample: `const [n, setN] = useState(0);
function onClick() {
  setN((v) => v + 1);
  setN((v) => v + 1);
  console.log(n); // 0: это значение текущего рендера
}`,
  },
  'react-08': {
    level: 'Junior',
    correct: 'Изменить state новой ссылкой, получить новый рендер родителя или новое значение контекста',
    distractors: [
      'Изменить поле объекта в state напрямую: React следит за каждым свойством объекта',
      'Изменить переменную, объявленную через let внутри компонента, и дождаться рендера',
      'Изменить ref.current: React сравнивает его значение и перерисовывает компонент',
    ],
    whyWrong: [
      'React сравнивает ссылки, а не поля.',
      'Обычная переменная сбросится и рендер не вызовет.',
      'Изменение ref рендер не вызывает.',
    ],
    hint: 'Три источника: свой, от родителя и из контекста.',
    commonMistake: 'Сделать deals.push(x); setDeals(deals). Ссылка та же, рендера не будет.',
    interviewPitch: 'Рендер запускают свой state, рендер родителя и контекст. Для state важна новая ссылка, поэтому обновляю иммутабельно.',
    visual: compare('Что изменили|Будет рендер', 'setDeals([...deals, x])|да', 'deals.push(x)|нет', 'ref.current = x|нет', 'рендер родителя|да, если нет memo'),
    docsUrl: [reactDocs('learn/updating-objects-in-state')],
    codeExample: `setDeal({ ...deal, stage: 'won' }); // новая ссылка — рендер
deal.stage = 'won';                 // React не заметит`,
  },
  'react-09': {
    level: 'Middle',
    correct: 'Опустить state ниже, обернуть в React.memo и сохранить ссылки на пропсы',
    distractors: [
      'Поднять state в корень приложения, чтобы компоненты получали данные сверху',
      'Обернуть каждую функцию и каждое значение в useMemo, даже самые простые',
      'Убрать key у списков, чтобы React не сравнивал элементы между собой',
    ],
    whyWrong: [
      'Тогда при любом изменении рендерится всё дерево.',
      'Сама мемоизация тоже стоит памяти и сравнений.',
      'Без key сравнение станет хуже и появятся ошибки.',
    ],
    hint: 'Сначала структура, потом мемоизация.',
    commonMistake: 'Обернуть компонент в memo и передавать ему новый объект в пропсах на каждом рендере.',
    interviewPitch: 'Сначала измеряю в Profiler. Потом переношу state ближе к месту использования, и лишь затем добавляю memo со стабильными пропсами.',
    visual: flow('Измерить|React Profiler', 'Перенести state|ближе к месту', 'React.memo|тяжёлый компонент', 'useCallback, useMemo|стабильные пропсы'),
    docsUrl: [reactDocs('reference/react/memo')],
    codeExample: `const Row = memo(function Row({ deal, onOpen }) {
  return <tr onClick={() => onOpen(deal.id)}><td>{deal.title}</td></tr>;
});
const onOpen = useCallback((id) => setActive(id), []);`,
  },
  'react-10': {
    level: 'Middle',
    correct: 'Классовый компонент с поверхностным сравнением props и state перед рендером',
    distractors: [
      'Функциональный компонент без побочных эффектов, который не принимает пропсы',
      'Классовый компонент с глубоким сравнением всех вложенных объектов и массивов',
      'Классовый компонент без собственного состояния, который рендерится один раз',
    ],
    whyWrong: [
      'Это класс, а «чистая функция» — другое понятие.',
      'Сравнение поверхностное, вложенные изменения он не заметит.',
      'Состояние у него может быть, а рендериться он может много раз.',
    ],
    hint: 'Аналог React.memo из мира классов.',
    commonMistake: 'Мутировать массив в props: ссылка та же, и PureComponent не обновится.',
    interviewPitch: 'Это Component со встроенным shouldComponentUpdate. Сравнение поверхностное, поэтому данные нужно обновлять иммутабельно.',
    visual: compare('Изменение|Component|PureComponent', 'Те же props|рендер|пропуск', 'Новая ссылка|рендер|рендер', 'Мутация объекта|рендер|пропуск, ошибка'),
    docsUrl: [reactDocs('reference/react/PureComponent')],
    codeExample: `class Row extends React.PureComponent {
  render() { return <li>{this.props.title}</li>; }
}`,
  },
  'react-11': {
    level: 'Junior',
    correct: 'Чтобы React узнавал элементы между рендерами при добавлении, удалении и сортировке',
    distractors: [
      'Чтобы задать порядок вывода: элементы сортируются по возрастанию значения key',
      'Чтобы получить значение в дочернем компоненте: key доступен там через props',
      'Чтобы убрать предупреждение в консоли: на поведение списка key не влияет',
    ],
    whyWrong: [
      'Порядок задаёт массив, а не key.',
      'key в props не попадает, id передают отдельно.',
      'Без верного key путаются состояния строк.',
    ],
    hint: 'Бейдж с именем: места меняются, а человек тот же.',
    commonMistake: 'Ставить key={index} в сортируемом списке: введённый текст «переедет» к чужой строке.',
    interviewPitch: 'Key — личность элемента. Беру стабильный id из данных. Индекс допустим, только если список не меняется. Сменой key можно и сбросить состояние.',
    visual: compare('Удалили первую строку|key = index|key = id', 'Что видит React|изменились все строки|исчезла одна', 'Введённый текст|сместится|останется на месте'),
    docsUrl: [reactDocs('learn/rendering-lists')],
    codeExample: `{deals.map((deal) => (
  <DealRow key={deal.id} deal={deal} />
))}`,
  },
  'react-12': {
    level: 'Junior',
    correct: 'Сгруппировать несколько элементов без лишнего узла в DOM',
    distractors: [
      'Загрузить часть страницы позже, когда она понадобится',
      'Вывести элементы в другом месте DOM, например в body',
      'Запомнить разметку, чтобы не создавать её повторно',
    ],
    whyWrong: [
      'Это React.lazy и Suspense.',
      'Это createPortal.',
      'Это мемоизация.',
    ],
    hint: 'Компонент возвращает один корень, но лишний div ломает таблицу.',
    commonMistake: 'Пытаться поставить key на <>. Для ключа нужна полная запись <Fragment key={id}>.',
    interviewPitch: 'Группирует элементы без обёртки. Особенно важен в таблицах, флексах и гридах, где лишний div ломает раскладку.',
    visual: compare('|<div>|<>...</>', 'Узел в DOM|добавится|нет', 'Внутри <tr>|сломает таблицу|работает', 'key|можно|только у <Fragment>'),
    docsUrl: [reactDocs('reference/react/Fragment')],
    codeExample: `function Cells({ deal }) {
  return (
    <>
      <td>{deal.title}</td>
      <td>{deal.amount}</td>
    </>
  );
}`,
  },
  'react-13': {
    level: 'Middle',
    correct: 'Отрисовать компонент в другом узле DOM, сохранив контекст и всплытие событий React',
    distractors: [
      'Передать данные между страницами приложения, сохранив их после перезагрузки',
      'Перенести компонент в другой узел DOM, при этом контекст и события теряются',
      'Подключить один React-проект к другому через общий адрес и отдельную сборку',
    ],
    whyWrong: [
      'Портал не передаёт и не хранит данные.',
      'Для React компонент остаётся на своём месте в дереве, контекст работает.',
      'Это микрофронтенды.',
    ],
    hint: 'Модальное окно обрезается родителем с overflow: hidden.',
    commonMistake: 'Забыть, что клик в модалке всплывёт к родителю по дереву React.',
    interviewPitch: 'Портал меняет место в DOM, но не место в дереве React. Беру для модалок, тултипов и меню, которые обрезает overflow или z-index.',
    visual: compare('|Дерево React|Дерево DOM', 'Модалка внутри|DealCard|document.body', 'Контекст|доступен|—', 'Клик всплывёт к|DealCard|body'),
    docsUrl: [reactDocs('reference/react-dom/createPortal')],
    codeExample: `import { createPortal } from 'react-dom';

const Modal = ({ children }) =>
  createPortal(<div role="dialog">{children}</div>, document.body);`,
  },
  'react-14': {
    level: 'Junior',
    correct: 'Ссылка на DOM-узел или изменяемое значение, которое не вызывает рендер',
    distractors: [
      'Ссылка на родительский компонент, через которую меняют его состояние',
      'Адрес страницы, на которую перейдёт пользователь при клике по кнопке',
      'Состояние, которое React синхронизирует между всеми компонентами',
    ],
    whyWrong: [
      'Состояние родителя меняют через переданный коллбэк.',
      'Это href у ссылки.',
      'Для общего состояния есть контекст или стор.',
    ],
    hint: 'Как поставить фокус в поле поиска?',
    commonMistake: 'Читать и менять ref.current прямо во время рендера. Это делают в обработчиках и эффектах.',
    interviewPitch: 'Ref — коробка с полем current. Хранит DOM-узел или значение вроде id таймера, и его изменение не вызывает рендер.',
    visual: compare('|useState|useRef', 'Живёт между рендерами|да|да', 'Изменение вызывает рендер|да|нет', 'Для чего|данные на экране|DOM, таймеры'),
    docsUrl: [reactDocs('learn/referencing-values-with-refs')],
    codeExample: `const input = useRef(null);
useEffect(() => { input.current?.focus(); }, []);
return <input ref={input} placeholder="Поиск клиента" />;`,
  },
  'react-15': {
    level: 'Junior',
    correct: 'Способ передать данные вглубь дерева без пропсов; контекстов может быть много',
    distractors: [
      'Способ передать данные вглубь дерева без пропсов; контекст бывает только один',
      'Хранилище на сервере, общее для всех пользователей; контекстов может быть много',
      'Объект с настройками сборки проекта; контекст создаётся один раз при запуске',
    ],
    whyWrong: [
      'Ограничения нет, контексты обычно делят по темам.',
      'Контекст живёт в памяти браузера одного пользователя.',
      'К сборке проекта контекст не относится.',
    ],
    hint: 'Тема оформления нужна кнопке на десятом уровне вложенности.',
    commonMistake: 'Сложить всё в один контекст: при любом изменении обновятся все подписчики.',
    interviewPitch: 'Контекст избавляет от prop drilling. Делю его по темам: пользователь, тема, права. Для часто меняющихся данных лучше стор с селекторами.',
    visual: tree('AuthContext.Provider|текущий пользователь', '  ThemeContext.Provider|тема', '    Layout|не передаёт пропсы', '      Header', '        Avatar|useContext(AuthContext)'),
    docsUrl: [reactDocs('learn/passing-data-deeply-with-context')],
    codeExample: `const AuthContext = createContext(null);

<AuthContext.Provider value={user}><App /></AuthContext.Provider>

const user = useContext(AuthContext);`,
  },
  'react-16': {
    level: 'Middle',
    correct: 'Чтобы делиться логикой: компонент вызывает функцию из пропса и передаёт ей данные',
    distractors: [
      'Чтобы ускорить вывод: компонент кэширует разметку и отдаёт её без пересчёта',
      'Чтобы запретить рендер: компонент получает флаг и пропускает своё обновление',
      'Чтобы менять стили: компонент получает функцию, которая возвращает имя класса',
    ],
    whyWrong: [
      'Кэширование — задача memo и useMemo.',
      'Это shouldComponentUpdate.',
      'Функция возвращает разметку, а не класс.',
    ],
    hint: 'Компонент знает «что», а как показать — решаете вы.',
    commonMistake: 'Применять его там, где хватит своего хука: вложенность растёт.',
    interviewPitch: 'Компонент держит логику, а внешний вид задаёт функция снаружи. Сейчас чаще пишу хук, но паттерн жив в библиотеках таблиц и списков.',
    visual: flow('<Mouse render={fn}>|логика внутри', 'x, y|внутреннее состояние', 'fn({ x, y })|вызов пропса', 'Разметка|решает родитель'),
    docsUrl: [reactDocs('reference/react/cloneElement')],
    codeExample: `function Toggle({ children }) {
  const [on, setOn] = useState(false);
  return children({ on, toggle: () => setOn((v) => !v) });
}
<Toggle>{({ on, toggle }) => <button onClick={toggle}>{on ? 'Да' : 'Нет'}</button>}</Toggle>`,
  },
  'react-17': {
    level: 'Middle',
    correct: 'Функция, которая принимает компонент и возвращает новый с добавленной логикой',
    distractors: [
      'Компонент, который стоит на верхнем уровне дерева и хранит общее состояние',
      'Функция, которая принимает состояние и действие, а возвращает новое состояние',
      'Компонент, который отображается поверх остальных: модальное окно или тултип',
    ],
    whyWrong: [
      'Это корневой компонент или провайдер.',
      'Это reducer.',
      'Для этого используют порталы.',
    ],
    hint: 'withAuth(DealsPage)',
    commonMistake: 'Создавать HOC внутри рендера: каждый раз это новый компонент, и состояние сбросится.',
    interviewPitch: 'Функция-обёртка над компонентом: проверка прав, логирование. Сейчас ту же задачу чаще решает хук, но HOC встречаются в старом коде.',
    visual: flow('DealsPage|исходный компонент', 'withAuth()|добавляет проверку', 'Новый компонент|есть права — покажет страницу', 'Нет прав|страница входа'),
    docsUrl: [reactDocs('learn/reusing-logic-with-custom-hooks')],
    codeExample: `const withAuth = (Component) => function Guarded(props) {
  const user = useContext(AuthContext);
  return user ? <Component {...props} /> : <Login />;
};
export default withAuth(DealsPage);`,
  },
  'react-18': {
    level: 'Middle',
    correct: 'Классом с getDerivedStateFromError для запасного UI и componentDidCatch для логов',
    distractors: [
      'Функцией с хуком useErrorBoundary, который входит в стандартный набор React',
      'Обернуть вызов компонента в try/catch внутри JSX родительского компонента',
      'Обработчиком window.onerror, который перерисует упавшую часть интерфейса',
    ],
    whyWrong: [
      'Такого хука в самом React нет, его дают библиотеки.',
      'JSX лишь описывает элемент, рендер происходит позже, вне try.',
      'onerror годится для логов, но интерфейс не восстановит.',
    ],
    hint: 'Одна из немногих задач, где до сих пор нужен класс.',
    commonMistake: 'Ждать, что граница поймает ошибку в обработчике клика или в промисе. Она ловит только ошибки рендера и эффектов.',
    interviewPitch: 'Пишу класс или беру react-error-boundary. Ставлю границы вокруг крупных блоков, чтобы упавший виджет не ронял всю CRM.',
    visual: tree('App', '  Sidebar|работает', '  ErrorBoundary|ловит ошибку', '    DealsChart|упал, виден запасной UI', '  DealsTable|работает'),
    docsUrl: [reactDocs('reference/react/Component')],
    codeExample: `class ErrorBoundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error, info) { report(error, info); }
  render() {
    return this.state.failed ? <p>Блок недоступен</p> : this.props.children;
  }
}`,
  },
  'react-19': {
    level: 'Junior',
    correct: 'Дают функциям состояние, эффекты и общую логику: useState, useEffect, useRef и другие',
    distractors: [
      'Дают классам доступ к новым методам: componentDidMount, componentDidUpdate и другим',
      'Дают доступ к серверу и базе данных: useQuery, useServer, useDatabase и другие',
      'Дают возможность менять DOM напрямую: querySelector, appendChild и другие функции',
    ],
    whyWrong: [
      'В классах хуки не работают.',
      'Встроенных хуков для базы нет, useQuery — из библиотеки.',
      'Это методы DOM API.',
    ],
    hint: 'Имена всех хуков начинаются одинаково.',
    commonMistake: 'Перечислить только useState и useEffect. Сгруппируйте хуки по назначению.',
    interviewPitch: 'Хуки дают функциям состояние, эффекты, доступ к контексту и DOM. Главное — свои хуки: выношу логику вроде useDebounce и переиспользую.',
    visual: compare('Задача|Хуки', 'Состояние|useState, useReducer', 'Эффекты|useEffect, useLayoutEffect', 'Общие данные|useContext', 'DOM и значения|useRef', 'Оптимизация|useMemo, useCallback'),
    docsUrl: [reactDocs('reference/react/hooks')],
    codeExample: `function useToggle(initial = false) {
  const [on, setOn] = useState(initial);
  const toggle = useCallback(() => setOn((v) => !v), []);
  return [on, toggle];
}`,
  },
  'react-20': {
    level: 'Junior',
    correct: 'Только на верхнем уровне и только в компонентах или своих хуках',
    distractors: [
      'Только внутри условий и циклов, чтобы не вызывать их лишний раз',
      'Только в классовых компонентах и не больше десяти на компонент',
      'Только после return, чтобы разметка появилась раньше данных',
    ],
    whyWrong: [
      'Как раз в условиях и циклах вызывать их нельзя.',
      'В классах хуки не работают, а лимита на количество нет.',
      'Код после return не выполнится.',
    ],
    hint: 'React узнаёт хуки по порядку вызова.',
    commonMistake: 'Поставить ранний return выше хука: порядок вызовов изменится.',
    interviewPitch: 'Вызываю на верхнем уровне и только из компонентов или хуков. React сопоставляет их по порядку, поэтому порядок не должен меняться. Следит за этим линтер.',
    visual: compare('Рендер|1-й хук|2-й хук|Итог', 'Первый|useState|useEffect|запомнили порядок', 'Второй, порядок тот же|useState|useEffect|всё верно', 'Второй, хук в if|useEffect|—|ошибка'),
    docsUrl: [reactDocs('reference/rules/rules-of-hooks')],
    codeExample: `// Нельзя
if (id) useEffect(() => load(id), [id]);
// Можно: условие внутри
useEffect(() => { if (id) load(id); }, [id]);`,
  },
  'react-21': {
    level: 'Junior',
    correct: 'Синхронизировать компонент с внешним миром: запросы, подписки, таймеры',
    distractors: [
      'Вычислять значения из props и state и сохранять их в другом состоянии',
      'Обрабатывать клики пользователя и отправлять данные из формы на сервер',
      'Запоминать результат тяжёлой функции, чтобы не считать его повторно',
    ],
    whyWrong: [
      'Производные значения считают прямо в рендере.',
      'Действия пользователя обрабатывают в обработчиках событий.',
      'Для этого есть useMemo.',
    ],
    hint: 'Всё, что живёт за пределами React.',
    commonMistake: 'Забыть очистку: останутся подписки, а старый ответ сервера перезапишет новый.',
    interviewPitch: 'Для синхронизации с внешней системой. Производные данные в эффекте не считаю, на клик реагирую в обработчике, а в запросах защищаюсь от гонок.',
    visual: loop('Рендер|новая разметка', 'Экран|браузер рисует', 'Очистка|прошлого эффекта', 'Эффект|подписка, запрос', 'Изменились зависимости|новый круг'),
    docsUrl: [reactDocs('learn/synchronizing-with-effects'), reactDocs('learn/you-might-not-need-an-effect')],
    codeExample: `useEffect(() => {
  const ctrl = new AbortController();
  fetch('/api/deals/' + id, { signal: ctrl.signal })
    .then((r) => r.json())
    .then(setDeal)
    .catch((e) => { if (e.name !== 'AbortError') throw e; });
  return () => ctrl.abort();
}, [id]);`,
  },
  'react-22': {
    level: 'Middle',
    correct: 'useLayoutEffect срабатывает до отрисовки экрана, useEffect — обычно после неё',
    distractors: [
      'useLayoutEffect срабатывает после отрисовки экрана, useEffect — до неё',
      'useLayoutEffect следит за размером окна, useEffect — за изменением данных',
      'useLayoutEffect работает только на сервере, useEffect — только в браузере',
    ],
    whyWrong: [
      'Порядок перепутан.',
      'За размером окна он не следит, для этого нужна подписка на resize.',
      'На сервере не выполняется ни один из них.',
    ],
    hint: 'Нужно измерить тултип до того, как его увидят.',
    commonMistake: 'Ставить useLayoutEffect по умолчанию: он задерживает отрисовку.',
    interviewPitch: 'По умолчанию useEffect. Layout-версию беру, когда нужно измерить элемент и сдвинуть его до показа, чтобы не было мерцания.',
    visual: flow('Рендер|вычислили разметку', 'DOM обновлён|экран ещё старый', 'useLayoutEffect|измерить, поправить', 'Отрисовка|пользователь видит', 'useEffect|запросы, подписки'),
    docsUrl: [reactDocs('reference/react/useLayoutEffect')],
    codeExample: `useLayoutEffect(() => {
  const { height } = tip.current.getBoundingClientRect();
  setTop(anchorTop - height);
}, [anchorTop]);`,
  },
  'react-23': {
    level: 'Middle',
    correct: 'Передать функцию, чтобы начальное значение вычислилось только при первом рендере',
    distractors: [
      'Передать промис, чтобы начальное значение загрузилось с сервера в фоновом режиме',
      'Не передавать ничего, чтобы значение появилось при первом обращении к нему',
      'Передать результат вызова, чтобы функция выполнялась заново при каждом рендере',
    ],
    whyWrong: [
      'Промис станет обычным значением state, ждать его React не будет.',
      'Тогда начальное значение — undefined.',
      'Это как раз то, чего избегают ленивой инициализацией.',
    ],
    hint: 'useState(load()) и useState(load) — в чём разница?',
    commonMistake: 'Поставить лишние скобки: useState(readStorage()) читает хранилище на каждом рендере.',
    interviewPitch: 'Передаю функцию, а не её результат. Удобно для чтения localStorage и тяжёлых вычислений. В StrictMode при разработке вызовется дважды.',
    visual: compare('|useState(calc())|useState(calc)', '1-й рендер|calc выполнен|calc выполнен', '2-й рендер|выполнен, результат выброшен|не выполнен', '100-й рендер|снова выполнен|не выполнен'),
    docsUrl: [reactDocs('reference/react/useState')],
    codeExample: `const [filters, setFilters] = useState(() =>
  JSON.parse(localStorage.getItem('filters') ?? '{}'),
);`,
  },
  'react-24': {
    level: 'Middle',
    correct: 'useRef хранит один объект между рендерами, createRef создаёт новый при каждом вызове',
    distractors: [
      'useRef создаёт новый объект при каждом вызове, createRef хранит один между рендерами',
      'useRef хранит только DOM-узлы, createRef — только числа, строки и другие значения',
      'useRef вызывает рендер при изменении current, а createRef меняется без обновления',
    ],
    whyWrong: [
      'Поведение перепутано местами.',
      'Хранить в current можно что угодно в обоих случаях.',
      'Ни один из них рендер не вызывает.',
    ],
    hint: 'Функция компонента выполняется заново при каждом рендере.',
    commonMistake: 'Вызвать createRef внутри функционального компонента: значение теряется на каждом рендере.',
    interviewPitch: 'В функциях — useRef, в классах — createRef в конструкторе или поле класса. Там он вызывается один раз на экземпляр.',
    visual: compare('|useRef|createRef', 'Где используют|функции|поле класса', '2-й рендер функции|тот же объект|новый объект', 'Начальное значение|любое|null'),
    docsUrl: [reactDocs('reference/react/useRef'), reactDocs('reference/react/createRef')],
    codeExample: `class Search extends React.Component {
  input = createRef();        // один раз на экземпляр
}
function SearchFn() {
  const input = useRef(null); // один на все рендеры
}`,
  },
  'react-25': {
    level: 'Middle',
    correct: 'useMemo запоминает результат вычисления, useCallback — саму функцию',
    distractors: [
      'useMemo запоминает саму функцию, useCallback — результат вычисления',
      'useMemo хранит данные после перезагрузки, useCallback — до закрытия вкладки',
      'useMemo откладывает вычисление, useCallback — вызов функции на потом',
    ],
    whyWrong: [
      'Назначение перепутано местами.',
      'Оба живут, пока смонтирован компонент.',
      'Хуки ничего не откладывают, это задача debounce.',
    ],
    hint: 'Оба возвращают прежнее, пока зависимости те же.',
    commonMistake: 'Оборачивать всё подряд. Без memo у дочернего компонента useCallback обычно бесполезен.',
    interviewPitch: 'UseMemo — для тяжёлых вычислений и стабильных объектов, useCallback — для функций, которые уходят в memo-компонент или в зависимости эффекта.',
    visual: compare('|useMemo|useCallback', 'Что хранит|результат функции|функцию', 'Пример|отсортированный список|onOpen для строки', 'Связь|useMemo(() => fn, [])|useCallback(fn, [])'),
    docsUrl: [reactDocs('reference/react/useMemo'), reactDocs('reference/react/useCallback')],
    codeExample: `const visible = useMemo(
  () => deals.filter((d) => d.stage === stage),
  [deals, stage],
);
const open = useCallback((id) => navigate('/deals/' + id), [navigate]);`,
  },
  'react-26': {
    level: 'Middle',
    correct: 'Для общего состояния: UI отправляет action, reducer возвращает новый state, UI обновляется',
    distractors: [
      'Для общего состояния: UI меняет store напрямую, а reducer сообщает об этом серверу',
      'Для маршрутов: UI отправляет адрес, reducer выбирает страницу, store хранит историю',
      'Для запросов: store обращается к API, reducer ждёт ответ, action показывает результат',
    ],
    whyWrong: [
      'Менять store напрямую нельзя, только через dispatch.',
      'Маршрутами занимается роутер.',
      'Reducer синхронный, запросы идут в middleware.',
    ],
    hint: 'Данные движутся строго по кругу и в одну сторону.',
    commonMistake: 'Хранить в Redux всё подряд, включая поля формы и кэш сервера.',
    interviewPitch: 'Однонаправленный поток: dispatch, middleware, reducer, store, UI. Пишу на Redux Toolkit. Кэш сервера отдаю RTK Query, локальное состояние оставляю в компоненте.',
    visual: loop('UI|клик', 'dispatch(action)|что случилось', 'Middleware|логи, запросы', 'Reducer|новый state', 'Store|хранит и уведомляет'),
    docsUrl: ['https://redux.js.org/tutorials/essentials/part-1-overview-concepts'],
    codeExample: `const deals = createSlice({
  name: 'deals',
  initialState: [],
  reducers: {
    added: (state, action) => { state.push(action.payload); }, // Immer
  },
});`,
  },
  'react-27': {
    level: 'Middle',
    correct: 'Прослойка между dispatch и reducer: логирование, запросы, обработка ошибок',
    distractors: [
      'Прослойка между reducer и UI: выбирает данные и пересчитывает их для экрана',
      'Прослойка между браузером и сервером: проверяет токен и права пользователя',
      'Прослойка между store и localStorage: включена в Redux и сохраняет состояние',
    ],
    whyWrong: [
      'Это селекторы.',
      'Это middleware на бэкенде, другой слой.',
      'Сохранение дают отдельные библиотеки, оно не встроено.',
    ],
    hint: 'Охранник на входе в reducer.',
    commonMistake: 'Забыть вызвать next(action): действие не дойдёт до reducer.',
    interviewPitch: 'Перехватывает action до reducer. Там живут побочные эффекты: thunk, RTK Query, логирование.',
    visual: flow('dispatch|action', 'logger|записал', 'thunk|выполнил запрос', 'reducer|новый state'),
    docsUrl: ['https://redux.js.org/understanding/history-and-design/middleware'],
    codeExample: `const logger = (store) => (next) => (action) => {
  console.log('до', store.getState());
  const result = next(action);
  console.log('после', store.getState());
  return result;
};`,
  },
  'react-28': {
    level: 'Middle',
    correct: 'В middleware или в компоненте, но никогда не внутри reducer',
    distractors: [
      'Внутри reducer, потому что только он имеет доступ к состоянию',
      'Внутри селектора, потому что он вызывается при каждом чтении',
      'Внутри action, потому что это обычный объект с любыми полями',
    ],
    whyWrong: [
      'Reducer обязан быть чистым.',
      'Селектор тоже должен быть чистой функцией.',
      'Action — данные о событии, он ничего не выполняет.',
    ],
    hint: 'Какая часть Redux обязана быть чистой функцией?',
    commonMistake: 'Вызвать Date.now() или Math.random() в reducer. Это тоже нарушает чистоту.',
    interviewPitch: 'В thunk, listener middleware или RTK Query. Reducer остаётся чистым: одинаковый вход — одинаковый выход, иначе ломается отладка.',
    visual: compare('Место|Можно запрос|Почему', 'Компонент, эффект|да|вне Redux', 'Middleware, thunk|да|для этого и создан', 'Reducer|нет|чистая функция', 'Селектор|нет|чистая функция'),
    docsUrl: ['https://redux.js.org/style-guide/'],
    codeExample: `const loadDeals = createAsyncThunk('deals/load', async () => {
  const res = await fetch('/api/deals');
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.json();
});`,
  },
  'react-29': {
    level: 'Middle',
    correct: 'Передаёт action следующему middleware, а последний отдаёт его в reducer',
    distractors: [
      'Возвращает следующее состояние, не дожидаясь выполнения reducer',
      'Запускает следующий рендер компонента после обновления хранилища',
      'Отправляет action заново с начала цепочки, как это делает dispatch',
    ],
    whyWrong: [
      'Новое состояние вычисляет reducer.',
      'Рендером управляет React.',
      'С начала цепочки отправляет store.dispatch, а next идёт дальше.',
    ],
    hint: 'Передать эстафетную палочку.',
    commonMistake: 'Вызвать store.dispatch(action) вместо next(action): получится бесконечный цикл.',
    interviewPitch: 'Next передаёт действие дальше по цепочке, dispatch — запускает её заново. Не вызвав next, я блокирую действие.',
    visual: compare('|next(action)|dispatch(action)', 'Куда идёт|к следующему|в начало цепочки', 'Не вызвать|action остановлен|—', 'Опасность|забыть вызвать|бесконечный цикл'),
    docsUrl: ['https://redux.js.org/understanding/history-and-design/middleware'],
    codeExample: `const onlyAdmin = (store) => (next) => (action) => {
  if (action.type === 'deals/removed' && !store.getState().user.isAdmin) return;
  return next(action);
};`,
  },
  'react-30': {
    level: 'Middle',
    correct: 'Достают нужную часть state и с мемоизацией не пересчитывают её зря',
    distractors: [
      'Меняют нужную часть state и уведомляют об этом остальные компоненты',
      'Находят DOM-элементы по классу и связывают их с данными хранилища',
      'Проверяют права пользователя перед каждым обращением к хранилищу',
    ],
    whyWrong: [
      'Состояние меняет только reducer.',
      'К DOM и CSS-селекторам они не относятся.',
      'Проверка прав — отдельная логика.',
    ],
    hint: 'select — выбрать.',
    commonMistake: 'Возвращать из useSelector новый массив через filter: компонент обновится после любого action.',
    interviewPitch: 'Селектор прячет форму стора и отдаёт срез. Для производных данных беру createSelector: он вернёт прежнюю ссылку, пока входы те же.',
    visual: flow('state|весь стор', 'selectDeals|срез', 'createSelector|фильтр с памятью', 'Компонент|рендер при новой ссылке'),
    docsUrl: ['https://redux.js.org/usage/deriving-data-selectors'],
    codeExample: `const selectWon = createSelector(
  (s) => s.deals,
  (deals) => deals.filter((d) => d.stage === 'won'),
);
const won = useSelector(selectWon);`,
  },
  'react-31': {
    level: 'Junior',
    correct: 'action — объект с полем type, action creator — функция, которая его создаёт',
    distractors: [
      'action — функция, которая создаёт событие, action creator — объект с полем type',
      'action — изменение состояния, action creator — компонент, где оно произошло',
      'action — запрос к серверу, action creator — сервер, который на него отвечает',
    ],
    whyWrong: [
      'Определения перепутаны местами.',
      'Action лишь сообщает о событии, состояние меняет reducer.',
      'К серверу эти понятия напрямую не относятся.',
    ],
    hint: 'Письмо и тот, кто его написал.',
    commonMistake: 'Передать в dispatch сам creator без вызова: dispatch(addDeal) вместо dispatch(addDeal(x)).',
    interviewPitch: 'Action — описание события, creator — фабрика таких описаний. В Redux Toolkit createSlice создаёт их сам.',
    visual: flow('addDeal(deal)|action creator', '{ type, payload }|action', 'dispatch|отправка', 'reducer|новый state'),
    docsUrl: ['https://redux.js.org/tutorials/fundamentals/part-7-standard-patterns'],
    codeExample: `const dealAdded = (deal) => ({ type: 'deals/added', payload: deal });
dispatch(dealAdded({ id: 1, title: 'Альфа' }));`,
  },
};

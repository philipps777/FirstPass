import type { ExtraMap } from './types.ts';
import { compare, flow, live, mdn, mdnEn, mysqlDocs, svg, tree } from './helpers.ts';

const TS = 'https://www.typescriptlang.org/docs/handbook/';

export const sql: ExtraMap = {
  'sql-mysql-01': {
    level: 'Junior',
    correct: 'РСУБД — таблицы со схемой, связями и транзакциями, NoSQL — гибкие модели данных',
    distractors: [
      'РСУБД — устаревшие базы для малых объёмов, NoSQL — их современная замена для всего',
      'РСУБД хранит данные на диске, NoSQL — только в памяти и теряет их при перезапуске',
      'РСУБД работает по SQL, а в NoSQL невозможны никакие запросы, только полный перебор',
    ],
    whyWrong: [
      'Реляционные базы активно развиваются и держат большие объёмы.',
      'MongoDB, например, хранит данные на диске.',
      'У NoSQL есть свои языки запросов и индексы.',
    ],
    hint: 'Насколько важны связи между клиентом, сделкой и оплатой?',
    commonMistake: 'Говорить, что NoSQL «без схемы». Схема есть, просто за ней следит приложение.',
    interviewPitch: 'Для CRM беру реляционную базу: много связей и денег. Redis добавляю под кэш и сессии. Это не конкуренты, а инструменты под разные задачи.',
    visual: compare('|РСУБД|NoSQL', 'Структура|таблицы, схема|документы, ключи, графы', 'Связи|JOIN, внешние ключи|часто вложенность', 'Примеры|MySQL, PostgreSQL|MongoDB, Redis', 'В CRM|сделки, клиенты|кэш, сессии'),
    docsUrl: [mysqlDocs('what-is-mysql')],
    codeExample: `SELECT d.title, c.name
FROM deals d
JOIN companies c ON c.id = d.company_id;`,
  },
  'sql-mysql-02': {
    level: 'Junior',
    correct: 'PRIMARY KEY уникально определяет строку, FOREIGN KEY ссылается на строку другой таблицы',
    distractors: [
      'PRIMARY KEY ссылается на строку другой таблицы, FOREIGN KEY уникально определяет свою',
      'PRIMARY KEY шифрует данные строки, FOREIGN KEY открывает к ним доступ другим сервисам',
      'PRIMARY KEY ускоряет чтение, FOREIGN KEY ускоряет запись, других отличий между ними нет',
    ],
    whyWrong: [
      'Определения перепутаны местами.',
      'К шифрованию ключи таблиц не относятся.',
      'Их главная задача — уникальность и целостность, а не скорость.',
    ],
    hint: 'Номер паспорта и ссылка на чужой паспорт.',
    commonMistake: 'Не продумать ON DELETE. Удаление компании может стереть сделки или запретиться.',
    interviewPitch: 'Первичный ключ — личность строки, внешний — гарантия, что связь ведёт на существующую запись. Для сделок ставлю RESTRICT, а не CASCADE.',
    visual: compare('companies|deals', 'id (PK)|id (PK)', 'name|title', '—|company_id (FK) ведёт на companies.id'),
    docsUrl: [mysqlDocs('create-table-foreign-keys')],
    codeExample: `CREATE TABLE deals (
  id INT PRIMARY KEY AUTO_INCREMENT,
  company_id INT NOT NULL,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE RESTRICT
);`,
  },
  'sql-mysql-03': {
    level: 'Junior',
    correct: 'Один к одному, один ко многим и многие ко многим через промежуточную таблицу',
    distractors: [
      'Один к одному, один ко многим и многие ко многим через два внешних ключа в одной из таблиц',
      'Прямая, обратная и циклическая: направление задаётся порядком создания таблиц',
      'Внутренняя, левая и правая: тип связи выбирают при написании каждого запроса',
    ],
    whyWrong: [
      'Для M:N нужна отдельная таблица: в одной ячейке список ссылок не хранят.',
      'Порядок создания таблиц тип связи не определяет.',
      'Это виды JOIN, а не связей.',
    ],
    hint: 'В одной сделке много товаров, и один товар бывает во многих сделках.',
    commonMistake: 'Хранить id товаров строкой через запятую: по ней нельзя нормально соединять и искать.',
    interviewPitch: 'Три вида. Для многих ко многим делаю связующую таблицу и храню в ней данные связи: количество и цену на момент сделки.',
    visual: tree('deals|сделка', '  company_id|N:1, много сделок у компании', '  deal_products|связующая таблица M:N', '    product_id|ссылка на товар', '    qty, price|данные самой связи'),
    docsUrl: [mysqlDocs('example-foreign-keys')],
    codeExample: `CREATE TABLE deal_products (
  deal_id INT, product_id INT,
  qty INT NOT NULL, price DECIMAL(12,2) NOT NULL,
  PRIMARY KEY (deal_id, product_id)
);`,
  },
  'sql-mysql-04': {
    level: 'Middle',
    correct: 'Разделение данных на таблицы, чтобы каждый факт хранился один раз и не противоречил себе',
    distractors: [
      'Объединение таблиц в одну широкую, чтобы запросы выполнялись быстрее и без JOIN',
      'Приведение всех чисел и дат к одному формату, чтобы их можно было сравнивать',
      'Сжатие редко используемых строк, чтобы таблица занимала меньше места на диске',
    ],
    whyWrong: [
      'Это денормализация, обратный приём.',
      'Это очистка данных, а не проектирование схемы.',
      'Это сжатие или архивирование.',
    ],
    hint: 'Телефон компании записан в ста сделках. Что будет, когда он изменится?',
    commonMistake: 'Нормализовать цену в сделке. Цена на момент продажи — отдельный факт, её нужно сохранить.',
    interviewPitch: '1НФ — атомарные значения, 2НФ — зависимость от всего ключа, 3НФ — никаких зависимостей между неключевыми полями. Для отчётов иногда сознательно денормализую.',
    visual: flow('Одна таблица|повторы, списки в ячейках', '1НФ|одно значение в ячейке', '2НФ|зависит от всего ключа', '3НФ|зависит только от ключа'),
    docsUrl: ['https://learn.microsoft.com/ru-ru/office/troubleshoot/access/database-normalization-description'],
    codeExample: `-- Было: deals(id, title, company_name, company_phone)
-- Стало:
-- companies(id, name, phone)
-- deals(id, title, company_id)`,
  },
  'sql-mysql-05': {
    level: 'Junior',
    correct: 'INNER — только совпадения, LEFT — все строки слева, RIGHT — все строки справа',
    distractors: [
      'INNER — все строки обеих таблиц, LEFT — только совпадения, RIGHT — без совпадений',
      'INNER — строки внутри одной таблицы, LEFT — сортировка влево, RIGHT — вправо',
      'INNER — самый медленный, LEFT и RIGHT — быстрые версии с тем же результатом',
    ],
    whyWrong: [
      'Все строки обеих таблиц даёт FULL JOIN, которого в MySQL нет.',
      'К сортировке соединения не относятся.',
      'Результаты разные, это не вопрос скорости.',
    ],
    hint: 'Попадёт ли в отчёт компания без сделок?',
    commonMistake: 'Добавить условие на правую таблицу в WHERE: LEFT JOIN превратится в INNER. Условие ставят в ON.',
    interviewPitch: 'Если нужны компании даже без сделок — LEFT JOIN, если только со сделками — INNER. RIGHT почти не использую: проще поменять таблицы местами.',
    visual: live('sql-join'),
    docsUrl: [mysqlDocs('join')],
    codeExample: `SELECT c.name, COUNT(d.id) AS deals
FROM companies c
LEFT JOIN deals d ON d.company_id = c.id
GROUP BY c.id, c.name;`,
  },
  'sql-mysql-06': {
    level: 'Junior',
    correct: 'WHERE фильтрует строки до группировки, HAVING — группы после неё',
    distractors: [
      'WHERE фильтрует группы после группировки, HAVING — строки до неё',
      'WHERE работает с числами и датами, HAVING — со строками и текстом',
      'WHERE нужен для SELECT, HAVING — для запросов UPDATE и DELETE',
    ],
    whyWrong: [
      'Порядок перепутан.',
      'Тип данных роли не играет.',
      'В UPDATE и DELETE тоже пишут WHERE.',
    ],
    hint: 'Где уже известна сумма SUM(amount)?',
    commonMistake: 'Писать обычные условия в HAVING: база сгруппирует лишние строки.',
    interviewPitch: 'WHERE — до GROUP BY, HAVING — после. Поэтому агрегаты проверяю в HAVING, а всё остальное отсекаю раньше, в WHERE.',
    visual: flow('FROM|все сделки', 'WHERE|только won', 'GROUP BY|по менеджеру', 'HAVING|сумма > 100 000', 'SELECT, ORDER BY|результат'),
    docsUrl: [mysqlDocs('select')],
    codeExample: `SELECT manager_id, SUM(amount) AS total
FROM deals
WHERE stage = 'won'
GROUP BY manager_id
HAVING SUM(amount) > 100000;`,
  },
  'sql-mysql-07': {
    level: 'Middle',
    correct: 'Отдельная структура B-Tree ускоряет поиск, но занимает место и замедляет запись',
    distractors: [
      'Отдельная копия таблицы ускоряет запись, но замедляет поиск и сортировку строк',
      'Отметка в каждой строке ускоряет поиск, места не занимает и на запись не влияет',
      'Кэш частых запросов в памяти ускоряет поиск, но очищается при перезапуске базы',
    ],
    whyWrong: [
      'Всё наоборот: поиск быстрее, запись медленнее.',
      'Индекс занимает место, и его нужно обновлять.',
      'Индекс хранится на диске и переживает перезапуск.',
    ],
    hint: 'Предметный указатель в конце книги.',
    commonMistake: 'Забыть правило левого префикса: индекс (stage, created_at) не поможет поиску только по created_at.',
    interviewPitch: 'Индекс — отсортированное дерево со ссылками на строки. Ставлю под реальные WHERE и ORDER BY и проверяю через EXPLAIN. Лишние индексы тормозят вставку.',
    visual: compare('Поиск среди 1 000 000 строк|Без индекса|B-Tree', 'Сколько прочитать|до 1 000 000 строк|несколько страниц', 'INSERT|быстрее|нужно обновить дерево', 'Место на диске|нет|дополнительное'),
    docsUrl: [mysqlDocs('mysql-indexes'), mysqlDocs('explain')],
    codeExample: `CREATE INDEX idx_stage_created ON deals (stage, created_at);
EXPLAIN SELECT * FROM deals
WHERE stage = 'new' ORDER BY created_at DESC LIMIT 20;`,
  },
  'sql-mysql-08': {
    level: 'Middle',
    correct: 'Группа запросов по принципу «всё или ничего» с гарантиями ACID',
    distractors: [
      'Любой запрос к базе, время выполнения которого записано в журнал',
      'Группа запросов, которую база выполняет параллельно ради скорости',
      'Резервная копия таблицы, которую база создаёт перед изменением',
    ],
    whyWrong: [
      'Это медленный запрос из лога, а не определение транзакции.',
      'Параллельности транзакция не добавляет.',
      'Бэкап и транзакция решают разные задачи.',
    ],
    hint: 'Деньги списались, а на другой счёт не пришли. Как такого не допустить?',
    commonMistake: 'Держать транзакцию открытой, пока ждёте внешний API: строки остаются заблокированными.',
    interviewPitch: 'Либо применяются все изменения, либо ни одного. ACID — атомарность, согласованность, изолированность, долговечность. Транзакции делаю короткими.',
    visual: flow('START TRANSACTION|начало', 'UPDATE deals|этап won', 'INSERT payments|оплата', 'COMMIT|сохранить всё', 'ROLLBACK|или отменить всё'),
    docsUrl: [mysqlDocs('commit'), mysqlDocs('mysql-acid')],
    codeExample: `START TRANSACTION;
UPDATE deals SET stage = 'won' WHERE id = 42;
INSERT INTO payments (deal_id, amount) VALUES (42, 120000);
COMMIT; -- при ошибке: ROLLBACK`,
  },
  'sql-mysql-09': {
    level: 'Junior',
    correct: 'DELETE удаляет строки по условию, TRUNCATE очищает таблицу, DROP удаляет её целиком',
    distractors: [
      'DELETE удаляет таблицу целиком, TRUNCATE — строки по условию, DROP очищает таблицу',
      'DELETE удаляет столбцы таблицы, TRUNCATE — отдельные строки, DROP — только индексы',
      'DELETE помечает строки удалёнными, TRUNCATE переносит их в архив, DROP чистит архив',
    ],
    whyWrong: [
      'Команды перепутаны местами.',
      'Столбцы удаляет ALTER TABLE ... DROP COLUMN.',
      'Встроенного архива нет, пометку удаления делают сами через deleted_at.',
    ],
    hint: 'Что останется: строки, пустая таблица или ничего?',
    commonMistake: 'Рассчитывать на ROLLBACK после TRUNCATE. В MySQL он фиксирует транзакцию сам.',
    interviewPitch: 'DELETE — выборочно и с откатом в транзакции, TRUNCATE — быстро очистить и сбросить счётчик, DROP — удалить со структурой. В CRM чаще нужен soft delete.',
    visual: compare('|DELETE|TRUNCATE|DROP', 'WHERE|можно|нельзя|нельзя', 'ROLLBACK в MySQL|да|нет|нет', 'AUTO_INCREMENT|сохранится|сбросится|—', 'Структура|останется|останется|исчезнет'),
    docsUrl: [mysqlDocs('truncate-table'), mysqlDocs('delete')],
    codeExample: `DELETE FROM logs WHERE created_at < '2025-01-01';
TRUNCATE TABLE import_buffer;
DROP TABLE old_deals;`,
  },
  'sql-mysql-10': {
    level: 'Middle',
    correct: 'Ввод пользователя выполняется как SQL; защита — параметризованные запросы',
    distractors: [
      'Перегрузка базы множеством запросов; защита — ограничение их частоты',
      'Ввод пользователя выполняется как скрипт; защита — экранирование HTML',
      'Перехват запроса по сети; защита — передача данных только по HTTPS',
    ],
    whyWrong: [
      'Это DoS-атака.',
      'Это XSS: код выполняется в браузере, а не в базе.',
      'Это перехват трафика.',
    ],
    hint: 'Что будет, если ввести в поле поиска кавычку?',
    commonMistake: 'Думать, что ORM защищает всегда. Сырые запросы со склейкой строк уязвимы и в ней.',
    interviewPitch: 'Инъекция возможна, когда ввод склеивают с SQL. Передаю значения отдельно, параметрами. Имена столбцов для сортировки беру из белого списка.',
    visual: compare('|Склейка строк|Параметр', "Ввод: ' OR '1'='1|часть команды|просто текст", 'Результат|вернутся все строки|ничего не найдено', 'Безопасно|нет|да'),
    docsUrl: ['https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html', mdnEn('Glossary/SQL_Injection')],
    codeExample: `// Уязвимо
db.query("SELECT * FROM users WHERE email = '" + email + "'");
// Безопасно
db.execute('SELECT * FROM users WHERE email = ?', [email]);`,
  },
};

export const typescriptApi: ExtraMap = {
  'typescript-api-01': {
    level: 'Junior',
    correct: 'Ловит ошибки типов до запуска, подсказывает в редакторе и фиксирует контракты данных',
    distractors: [
      'Ускоряет работу приложения в браузере, потому что типы помогают движку выполнять код',
      'Проверяет ответы сервера во время работы и отклоняет данные с неверной структурой',
      'Заменяет автотесты: если проект собрался без ошибок, логика гарантированно верна',
    ],
    whyWrong: [
      'Типы удаляются при сборке, на скорость они не влияют.',
      'Во время работы типов уже нет, для этого нужен валидатор, например Zod.',
      'Типы не проверяют логику: сумму можно посчитать неверно и с типами.',
    ],
    hint: 'Когда вы узнаете об опечатке в имени поля: сейчас или от клиента?',
    commonMistake: 'Писать as Deal для ответа API и считать его проверенным. Это лишь обещание компилятору.',
    interviewPitch: 'В CRM десятки связанных сущностей. Типы ловят опечатки, делают рефакторинг безопасным и служат документацией. Границу с API дополнительно валидирую.',
    visual: flow('Код .ts|типы и логика', 'Компилятор|находит ошибки', 'Код .js|типов уже нет', 'Браузер|выполняет'),
    docsUrl: [TS + 'typescript-in-5-minutes.html'],
    codeExample: `interface Deal { id: number; title: string; stage: 'new' | 'won' | 'lost' }

function close(deal: Deal) {
  deal.stage = 'wonn'; // ошибка ещё в редакторе
}`,
  },
  'typescript-api-03': {
    level: 'Middle',
    correct: 'Параметры типов: одна функция или интерфейс работает с разными типами без потери точности',
    distractors: [
      'Тип any в другой записи: функция принимает что угодно, а проверки типов отключаются',
      'Генераторы кода: TypeScript создаёт отдельную копию функции под каждый новый тип',
      'Значения по умолчанию: функция сама подставляет аргументы, если их не передали',
    ],
    whyWrong: [
      'Дженерик сохраняет связь типов, а any её теряет.',
      'Копий кода нет, типы стираются при сборке.',
      'Это параметры по умолчанию.',
    ],
    hint: 'Коробка с наклейкой: содержимое разное, но известно заранее.',
    commonMistake: 'Добавлять T, который встречается один раз. Он ничего не связывает и не нужен.',
    interviewPitch: 'Дженерик — переменная для типа. Самый частый пример в CRM — постраничный ответ: оболочка одна, а элементы разные.',
    visual: flow('Paginated<T>|шаблон', 'T = Deal|подставили тип', 'items: Deal[]|точный результат', 'T = Client|тот же шаблон'),
    docsUrl: [TS + '2/generics.html'],
    codeExample: `interface Paginated<T> { items: T[]; total: number }

async function getPage<T>(url: string): Promise<Paginated<T>> {
  return (await fetch(url)).json();
}
const page = await getPage<Deal>('/api/deals'); // items: Deal[]`,
  },
  'typescript-api-04': {
    level: 'Middle',
    correct: 'any отключает проверки, unknown требует сначала проверить тип значения',
    distractors: [
      'any требует сначала проверить тип значения, unknown отключает проверки',
      'any подходит для объектов, unknown — только для примитивных значений',
      'any и unknown равнозначны, unknown появился как новое название для any',
    ],
    whyWrong: [
      'Поведение перепутано местами.',
      'Оба типа принимают любые значения.',
      'Отличие важное: с unknown нельзя работать без проверки.',
    ],
    hint: 'Один говорит «делай что хочешь», другой — «сначала докажи».',
    commonMistake: 'Поставить any, чтобы убрать ошибку: он распространяется дальше по коду.',
    interviewPitch: 'Unknown — безопасный any. Беру его для JSON и ошибок в catch, затем сужаю тип через typeof, in или type guard.',
    visual: compare('|any|unknown', 'Принимает любое значение|да|да', 'x.foo без проверки|разрешено|ошибка', 'Присвоить в string|разрешено|ошибка', 'Когда брать|почти никогда|данные извне'),
    docsUrl: [TS + '2/narrowing.html', TS + '2/functions.html'],
    codeExample: `try {
  await save();
} catch (err: unknown) {
  const text = err instanceof Error ? err.message : 'Неизвестная ошибка';
  toast(text);
}`,
  },
  'typescript-api-05': {
    level: 'Junior',
    correct: 'GET, POST, PUT, PATCH, DELETE; 2xx — успех, 4xx — ошибка клиента, 5xx — сервера',
    distractors: [
      'GET, POST, PUT, PATCH, DELETE; 2xx — успех, 4xx — ошибка сервера, 5xx — клиента',
      'SELECT, INSERT, UPDATE, DELETE; 1xx — успех, 2xx — ошибка клиента, 3xx — сервера',
      'OPEN, SEND, SAVE, CLOSE; 2xx — успех, 3xx — ошибка клиента, 4xx — ошибка сервера',
    ],
    whyWrong: [
      'Группы 4xx и 5xx перепутаны.',
      'Это команды SQL, а 2xx означает успех.',
      'Таких методов в HTTP нет, а 3xx — перенаправления.',
    ],
    hint: '404 — кто ошибся: тот, кто просил, или тот, кто отвечал?',
    commonMistake: 'Путать 401 и 403: 401 — не вошёл в систему, 403 — вошёл, но нет прав.',
    interviewPitch: 'Метод — действие, URL — ресурс, код — результат. PATCH для смены этапа, 201 после создания, 401 — нет входа, 403 — нет прав, 422 или 400 — ошибки валидации.',
    visual: compare('Запрос|Действие|Ответ', 'GET /deals/42|прочитать|200 или 404', 'POST /deals|создать|201 или 400', 'PATCH /deals/42|изменить этап|200 или 403', 'DELETE /deals/42|удалить|204'),
    docsUrl: [mdn('Web/HTTP/Status'), mdn('Web/HTTP/Methods')],
    codeExample: `const res = await fetch('/api/deals/42', { method: 'PATCH', headers, body });
if (res.status === 401) redirectToLogin();
if (res.status === 403) toast('Недостаточно прав');`,
  },
  'typescript-api-06': {
    level: 'Middle',
    correct: 'Короткий access-токен идёт в запросах, долгий refresh в HttpOnly cookie обновляет его',
    distractors: [
      'Короткий refresh-токен идёт в запросах, долгий access в localStorage обновляет его',
      'Один вечный токен хранится в localStorage, а сервер проверяет пароль при каждом запросе',
      'Access-токен шифрует данные пользователя, refresh-токен расшифровывает их на сервере',
    ],
    whyWrong: [
      'Роли перепутаны, а localStorage доступен любому скрипту на странице.',
      'Вечный токен нельзя безопасно отозвать, а пароль нужен только при входе.',
      'JWT обычно подписан, а не зашифрован: содержимое может прочитать любой.',
    ],
    hint: 'Дневной пропуск и паспорт, по которому выдают новый пропуск.',
    commonMistake: 'Класть в JWT секретные данные. Он закодирован в Base64URL и легко читается.',
    interviewPitch: 'Аутентификация — кто ты, авторизация — что можно. Access живёт минуты, refresh лежит в HttpOnly cookie и меняется при каждом обновлении. Подпись проверяет сервер.',
    visual: svg('jwt-auth'),
    docsUrl: ['https://www.jwt.io/introduction', mdn('Web/HTTP/Cookies')],
    codeExample: `async function api(url, options = {}) {
  let res = await call(url, options);
  if (res.status === 401 && (await refresh())) {
    res = await call(url, options); // повтор с новым токеном
  }
  return res;
}`,
  },
  'typescript-api-07': {
    level: 'Middle',
    correct: 'Браузер не даёт странице прочитать ответ с другого origin без разрешения сервера',
    distractors: [
      'Сервер не принимает запросы с другого origin, пока браузер не пришлёт пароль',
      'Браузер шифрует запросы на другой origin, и сервер не может их расшифровать',
      'Провайдер блокирует запросы на локальные адреса, пока не настроен домен',
    ],
    whyWrong: [
      'Ограничение накладывает браузер, а не сервер.',
      'К шифрованию CORS не относится.',
      'Провайдер ни при чём, всё происходит в браузере.',
    ],
    hint: 'Почему в Postman работает, а в браузере нет?',
    commonMistake: 'Считать CORS защитой сервера. Запрос может дойти, скрывается только ответ.',
    interviewPitch: 'Origin — протокол, домен и порт. Localhost:5173 и localhost:3000 — разные. Решаю заголовком на бэкенде или прокси в dev-сервере.',
    visual: flow('localhost:5173|страница', 'OPTIONS|можно ли PATCH', 'localhost:3000|Allow-Origin', 'PATCH|сам запрос', 'Ответ|доступен странице'),
    docsUrl: [mdn('Web/HTTP/CORS')],
    codeExample: `// vite.config.js: прокси на время разработки
export default {
  server: { proxy: { '/api': 'http://localhost:3000' } },
};`,
  },
};

export const crmArchitecture: ExtraMap = {
  'crm-architecture-01': {
    level: 'Junior',
    correct: 'Запись помечают датой в deleted_at и скрывают из выборок, но не стирают',
    distractors: [
      'Запись стирают из таблицы, но перед этим показывают окно подтверждения',
      'Запись стирают ночью по расписанию, чтобы не нагружать базу в течение дня',
      'Запись переносят в localStorage пользователя, где она хранится до очистки',
    ],
    whyWrong: [
      'Окно не вернёт данные после физического удаления.',
      'Это отложенное, но всё равно физическое удаление.',
      'Общие данные CRM нельзя хранить в одном браузере.',
    ],
    hint: 'Как работает «Корзина»?',
    commonMistake: 'Забыть фильтр deleted_at IS NULL в одном из запросов. Лучше вынести его в общий слой.',
    interviewPitch: 'Ставлю deleted_at вместо DELETE: можно восстановить, и отчёты не ломаются. Учитываю уникальные индексы и законы, требующие стереть персональные данные.',
    visual: compare('id|title|deleted_at|Видна в CRM', '1|Альфа|NULL|да', '2|Вектор|2026-03-01|нет, в корзине', '3|Орион|NULL|да'),
    docsUrl: [mysqlDocs('update')],
    codeExample: `UPDATE deals SET deleted_at = NOW() WHERE id = 42;   -- в корзину
SELECT * FROM deals WHERE deleted_at IS NULL;         -- активные
UPDATE deals SET deleted_at = NULL WHERE id = 42;    -- вернуть`,
  },
  'crm-architecture-02': {
    level: 'Middle',
    correct: 'Таблицы pipelines и stages, а в deals — ссылка stage_id на текущий этап',
    distractors: [
      'Отдельная таблица под каждый этап, а сделка переезжает между таблицами',
      'Одна колонка status, а список допустимых этапов перечислен в коде фронтенда',
      'JSON со всеми сделками внутри этапа, который обновляется целиком при сдвиге',
    ],
    whyWrong: [
      'Новый этап потребует новую таблицу, а отчёты станут сложными.',
      'Клиент не сможет настроить воронку без выпуска новой версии.',
      'Возникнут конфликты при одновременной работе, и не будет связей.',
    ],
    hint: 'Клиент хочет сам добавить этап «Согласование договора».',
    commonMistake: 'Не хранить историю переходов. Без неё не посчитать конверсию и время на этапе.',
    interviewPitch: 'Этапы — это данные, а не код. Воронка, этапы с порядком и цветом, сделка ссылается на этап. Плюс таблица переходов для аналитики.',
    visual: svg('crm-pipeline'),
    docsUrl: [mysqlDocs('create-table-foreign-keys')],
    codeExample: `CREATE TABLE stages (
  id INT PRIMARY KEY AUTO_INCREMENT,
  pipeline_id INT NOT NULL,
  name VARCHAR(100) NOT NULL,
  order_index INT NOT NULL,
  FOREIGN KEY (pipeline_id) REFERENCES pipelines(id)
);`,
  },
  'crm-architecture-03': {
    level: 'Middle',
    correct: 'Отдельная таблица, куда бэкенд пишет, кто, когда и что изменил: старое и новое значение',
    distractors: [
      'Колонка updated_at в таблице сделок: по ней видно дату и автора последнего изменения',
      'Журнал в браузере: фронтенд записывает клики пользователя и показывает их в карточке',
      'Ежедневная копия базы: чтобы узнать историю, сравнивают копии за соседние дни',
    ],
    whyWrong: [
      'Она хранит только последнюю дату, без автора и старых значений.',
      'Записи на клиенте легко подделать или потерять.',
      'Промежуточные изменения и авторы в копиях не видны.',
    ],
    hint: 'Менеджер говорит: «Это не я поменял сумму».',
    commonMistake: 'Писать журнал отдельно от изменения. Обе записи должны быть в одной транзакции.',
    interviewPitch: 'Таблица activity_logs: сущность, автор, действие, старое и новое значение. Пишу на бэкенде в той же транзакции и сохраняю только изменённые поля.',
    visual: compare('Поле|Было|Стало|Кто', 'stage|Переговоры|Оплата|Анна', 'amount|85 000|120 000|Олег', 'owner|Анна|Олег|Руководитель'),
    docsUrl: [mysqlDocs('json')],
    codeExample: `INSERT INTO activity_logs
  (entity_type, entity_id, user_id, action, old_value, new_value)
VALUES
  ('deal', 42, 7, 'update', '{"stage":"talks"}', '{"stage":"paid"}');`,
  },
  'crm-architecture-04': {
    level: 'Middle',
    correct: 'Страницы, фильтры и сортировка — на сервере, на клиенте — виртуализация и debounce',
    distractors: [
      'Все записи загрузить один раз, а фильтры и сортировку выполнять на клиенте в памяти',
      'Увеличить мощность сервера и кэш браузера, а таблицу оставить без изменений',
      'Скрыть лишние строки через display: none, чтобы браузер не тратил на них время',
    ],
    whyWrong: [
      'Первая загрузка будет долгой, а данные быстро устареют.',
      'Медлит отрисовка тысяч строк, мощный сервер это не исправит.',
      'Узлы всё равно создаются и занимают память.',
    ],
    hint: 'Сколько строк пользователь видит одновременно?',
    commonMistake: 'Использовать OFFSET на глубоких страницах: база читает и отбрасывает все предыдущие строки.',
    interviewPitch: 'Сервер отдаёт страницу по 50 строк, лучше курсором. Для бесконечного списка рисую только видимые строки. Поиск — с debounce и отменой старых запросов.',
    visual: flow('10 000 строк|в базе', 'WHERE + индекс|нужные', 'LIMIT 50|одна страница', 'Виртуализация|в DOM около 20 строк'),
    docsUrl: ['https://tanstack.com/virtual/latest', mysqlDocs('limit-optimization')],
    codeExample: `-- Курсор: быстро на любой глубине
SELECT id, title, amount FROM deals
WHERE id < :lastId
ORDER BY id DESC
LIMIT 50;`,
  },
  'crm-architecture-05': {
    level: 'Middle',
    correct: 'Пользователь получает роли, роли — права, а бэкенд проверяет их в каждом запросе',
    distractors: [
      'Пользователь получает роли, а фронтенд скрывает кнопки, поэтому сервер прав не проверяет',
      'Права записаны в коде по email пользователя, а при смене должности выпускают новую версию',
      'Каждая роль получает отдельную базу данных, а сервер выбирает её при входе в систему',
    ],
    whyWrong: [
      'Скрытая кнопка не мешает отправить запрос напрямую.',
      'Менять права через выпуск версии медленно и опасно.',
      'Данные общие, разделяют доступ, а не базы.',
    ],
    hint: 'Что случится, если отправить DELETE через консоль браузера?',
    commonMistake: 'Проверить право на действие, но не на конкретную запись: менеджер откроет чужую сделку по id.',
    interviewPitch: 'Users, roles, permissions. На бэкенде два уровня: можно ли действие и можно ли с этой записью. Фронтенд скрывает кнопки только ради удобства.',
    visual: compare('Право|Менеджер|Руководитель|Админ', 'Видеть сделки|свои|отдела|все', 'Менять этап|своих|отдела|всех', 'Удалять|нет|да|да', 'Управлять ролями|нет|нет|да'),
    docsUrl: ['https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html'],
    codeExample: `const can = (user, action, deal) =>
  user.permissions.includes(action + ':all') ||
  (user.permissions.includes(action + ':own') && deal.ownerId === user.id);

if (!can(user, 'deals.update', deal)) return res.sendStatus(403);`,
  },
  'crm-architecture-06': {
    level: 'Middle',
    correct: 'Карточка переезжает сразу, запрос уходит в фоне, а при ошибке она возвращается',
    distractors: [
      'Карточка ждёт ответ сервера, а пользователь в это время видит индикатор загрузки',
      'Карточка переезжает сразу, а сервер узнаёт об этом после перезагрузки страницы',
      'Карточка переезжает сама: система прогнозирует следующий этап по истории сделок',
    ],
    whyWrong: [
      'Это обычный, «пессимистичный» подход.',
      'Запрос уходит сразу, иначе изменения потеряются.',
      'К прогнозам термин не относится.',
    ],
    hint: 'Оптимист считает, что сервер ответит «да».',
    commonMistake: 'Не сохранить прежнее состояние. Тогда при ошибке нечего возвращать.',
    interviewPitch: 'Сохраняю снимок, обновляю интерфейс, шлю PATCH. При ошибке возвращаю снимок и показываю уведомление. Для оплаты и удаления так не делаю.',
    visual: live('optimistic'),
    docsUrl: ['https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates', 'https://ru.react.dev/reference/react/useOptimistic'],
    codeExample: `async function move(id, stageId) {
  const snapshot = deals;
  setDeals(deals.map((d) => (d.id === id ? { ...d, stageId } : d)));
  try {
    await api.patch('/deals/' + id, { stageId });
  } catch {
    setDeals(snapshot);
    toast('Не удалось переместить сделку');
  }
}`,
  },
};

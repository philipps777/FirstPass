import type { ExtraMap } from './types.ts';
import { awsDocs, compare, dockerDocs, flow, layers, svg, tree } from './helpers.ts';

export const docker: ExtraMap = {
  'docker-01': {
    level: 'Junior',
    correct: 'ВМ запускает свою гостевую ОС, контейнер использует ядро хоста и изолирует процесс',
    distractors: [
      'ВМ использует ядро хоста и изолирует процесс, контейнер запускает свою гостевую ОС',
      'ВМ работает только в облаке, контейнер — только на локальном компьютере разработчика',
      'ВМ хранит данные постоянно, контейнер запускается один раз и сразу удаляет сам себя',
    ],
    whyWrong: [
      'Определения перепутаны местами.',
      'Оба варианта работают и в облаке, и локально.',
      'Контейнер можно останавливать и запускать снова, удаляется он по команде или с флагом --rm.',
    ],
    hint: 'Отдельный дом или квартира в общем доме?',
    commonMistake: 'Называть контейнер «лёгкой виртуальной машиной». Это изолированный процесс, своего ядра у него нет.',
    interviewPitch: 'У ВМ своё ядро, поэтому изоляция сильнее, но старт дольше. Контейнер — процесс на ядре хоста, стартует быстро и занимает мало места.',
    visual: compare('|Виртуальная машина|Контейнер', 'Ядро ОС|своё|общее с хостом', 'Старт|обычно десятки секунд|обычно секунды и меньше', 'Размер|гигабайты|мегабайты', 'Изоляция|сильнее|слабее'),
    docsUrl: [dockerDocs('get-started/docker-overview/')],
    codeExample: `docker run --rm alpine uname -r
# покажет версию ядра хоста (на Windows и Mac — ядра служебной ВМ)`,
  },
  'docker-02': {
    level: 'Junior',
    correct: 'Образ — неизменяемый шаблон из слоёв, контейнер — его запущенный экземпляр',
    distractors: [
      'Образ — запущенный экземпляр, контейнер — неизменяемый шаблон из слоёв',
      'Образ — снимок экрана приложения, контейнер — папка с его исходным кодом',
      'Образ — файл настроек Dockerfile, контейнер — архив с готовым образом',
    ],
    whyWrong: [
      'Определения перепутаны местами.',
      'К картинкам образ не имеет отношения.',
      'Dockerfile — рецепт, по которому собирают образ.',
    ],
    hint: 'Класс и объект.',
    commonMistake: 'Менять файлы внутри контейнера и ждать, что они сохранятся в образе.',
    interviewPitch: 'Образ — как класс, контейнер — как экземпляр. Из одного образа запускаю сколько угодно контейнеров, у каждого свой слой для записи.',
    visual: flow('Dockerfile|рецепт', 'docker build|сборка', 'Образ|слои только для чтения', 'docker run|запуск', 'Контейнер|плюс слой записи'),
    docsUrl: [dockerDocs('get-started/docker-concepts/the-basics/what-is-an-image/'), dockerDocs('get-started/docker-concepts/the-basics/what-is-a-container/')],
    codeExample: `docker build -t crm-api .
docker run -d --name api1 crm-api
docker run -d --name api2 crm-api  # второй из того же образа`,
  },
  'docker-03': {
    level: 'Middle',
    correct: 'Собрать проект в одном образе, а в финальный взять только готовый результат',
    distractors: [
      'Запустить в одном контейнере сразу несколько сервисов: базу, API и фронтенд',
      'Собрать образ сразу для нескольких окружений: разработки, теста и продакшена',
      'Разбить сборку между несколькими серверами, чтобы она прошла параллельно',
    ],
    whyWrong: [
      'Для нескольких сервисов есть docker compose.',
      'Основная цель — убрать лишнее из финального образа.',
      'Стадии описывают содержимое, а не распределение по серверам.',
    ],
    hint: 'Нужен ли компилятор TypeScript на рабочем сервере?',
    commonMistake: 'Копировать весь код до npm ci: кэш слоя с зависимостями сбрасывается при каждой правке.',
    interviewPitch: 'В первой стадии ставлю зависимости и собираю, во вторую копирую только dist. Образ меньше, и в нём нет исходников и лишних инструментов.',
    visual: svg('docker-multistage'),
    docsUrl: [dockerDocs('build/building/multi-stage/')],
    codeExample: `FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html`,
  },
  'docker-04': {
    level: 'Middle',
    correct: 'COPY только копирует, ADD ещё распаковывает локальные архивы и качает по URL',
    distractors: [
      'ADD только копирует, COPY ещё распаковывает локальные архивы и качает по URL',
      'COPY работает при сборке образа, ADD — при каждом запуске контейнера из него',
      'COPY копирует файлы внутрь образа, ADD достаёт файлы из образа на компьютер',
    ],
    whyWrong: [
      'Возможности перепутаны местами.',
      'Обе инструкции выполняются при сборке.',
      'Из контейнера файлы достают командой docker cp.',
    ],
    hint: 'Одна инструкция простая, у другой есть «магия».',
    commonMistake: 'Брать ADD по привычке: архив неожиданно распакуется.',
    interviewPitch: 'По умолчанию COPY: он предсказуем. ADD — только когда нужна распаковка архива или загрузка с проверкой контрольной суммы.',
    visual: compare('|COPY|ADD', 'Локальные файлы|да|да', 'Распаковать .tar.gz|нет|да', 'Загрузить по URL|нет|да', 'Рекомендация|по умолчанию|только при нужде'),
    docsUrl: [dockerDocs('build/building/best-practices/')],
    codeExample: `COPY package*.json ./
COPY --chown=node:node . .
ADD rootfs.tar.gz /   # распакуется автоматически`,
  },
  'docker-05': {
    level: 'Middle',
    correct: 'ENTRYPOINT — основная команда, CMD — аргументы по умолчанию, их легко заменить',
    distractors: [
      'CMD — основная команда, ENTRYPOINT — аргументы по умолчанию, их легко заменить',
      'ENTRYPOINT выполняется при сборке образа, CMD — при запуске контейнера из него',
      'ENTRYPOINT открывает порт контейнера, CMD задаёт адрес, по которому он доступен',
    ],
    whyWrong: [
      'Роли перепутаны местами.',
      'При сборке выполняется RUN, а обе эти инструкции — при запуске.',
      'Порты описывает EXPOSE и публикует флаг -p.',
    ],
    hint: 'Что изменится, если дописать слова после docker run image?',
    commonMistake: 'Писать команду строкой, а не массивом: процесс не получит SIGTERM и завершится жёстко.',
    interviewPitch: 'ENTRYPOINT — что запускать, CMD — с чем по умолчанию. Аргументы из docker run заменяют CMD. Использую форму массива, чтобы доходили сигналы.',
    visual: compare('Команда запуска|Что выполнится', 'docker run img|node server.js', 'docker run img worker.js|node worker.js', 'docker run --entrypoint sh img|sh'),
    docsUrl: [dockerDocs('reference/dockerfile/')],
    codeExample: `ENTRYPOINT ["node"]
CMD ["server.js"]`,
  },
  'docker-06': {
    level: 'Junior',
    correct: 'Не пускает лишние файлы и секреты в контекст сборки: node_modules, .git, .env',
    distractors: [
      'Не даёт контейнеру читать указанные файлы и папки на компьютере во время работы',
      'Удаляет перечисленные файлы из проекта сразу после успешной сборки образа',
      'Запрещает Git отправлять Dockerfile и настройки сборки в общий репозиторий',
    ],
    whyWrong: [
      'Он действует при сборке, а не во время работы контейнера.',
      'Файлы на диске не удаляются.',
      'Для Git есть отдельный файл .gitignore.',
    ],
    hint: 'Аналог .gitignore, но для другой команды.',
    commonMistake: 'Полагаться на .gitignore: Docker его не читает, и .env попадёт в образ.',
    interviewPitch: 'Исключаю node_modules, .git, dist и .env. Сборка быстрее, кэш стабильнее, а секреты не попадают в слои.',
    visual: flow('Папка проекта|все файлы', '.dockerignore|фильтр', 'Контекст сборки|только нужное', 'Образ|без секретов'),
    docsUrl: [dockerDocs('build/concepts/context/')],
    codeExample: `# .dockerignore
node_modules
dist
.git
.env*
*.log`,
  },
  'docker-07': {
    level: 'Junior',
    correct: 'Подключить том (volume): он хранится отдельно и переживает удаление контейнера',
    distractors: [
      'Ничего не делать: контейнер сохраняет данные, и новый получит их автоматически',
      'Записать данные в образ через COPY и пересобирать его после каждого изменения',
      'Увеличить контейнеру лимит памяти, чтобы база держала все данные внутри неё',
    ],
    whyWrong: [
      'Слой записи удаляется вместе с контейнером.',
      'Образ — это шаблон, данные базы туда не кладут.',
      'Память очищается при остановке.',
    ],
    hint: 'Данные должны жить вне контейнера.',
    commonMistake: 'Выполнить docker compose down -v: флаг -v удалит и тома с данными.',
    interviewPitch: 'Для базы — именованный том, для кода при разработке — bind mount. Том не заменяет бэкап, его делаю отдельно.',
    visual: compare('|Volume|Bind mount', 'Где лежит|управляет Docker|ваша папка', 'Для чего|данные базы|код при разработке', 'После удаления контейнера|остаётся|остаётся'),
    docsUrl: [dockerDocs('engine/storage/volumes/')],
    codeExample: `services:
  db:
    image: mysql:8.4
    volumes:
      - db_data:/var/lib/mysql
volumes:
  db_data:`,
  },
  'docker-08': {
    level: 'Junior',
    correct: 'Описать все сервисы в одном YAML и поднимать весь стек одной командой',
    distractors: [
      'Объединить все сервисы в один образ и запускать их в одном контейнере',
      'Автоматически распределять контейнеры по серверам большого кластера',
      'Переписать Dockerfile проекта на YAML, чтобы образ собирался быстрее',
    ],
    whyWrong: [
      'Compose запускает отдельные контейнеры, а не один общий.',
      'Для кластера берут Kubernetes, ECS или Swarm.',
      'Compose не заменяет Dockerfile, а ссылается на него.',
    ],
    hint: 'Новый разработчик клонировал проект. Сколько команд ему нужно?',
    commonMistake: 'Обращаться к базе по localhost из контейнера API. Внутри сети нужен адрес по имени сервиса.',
    interviewPitch: 'Фронтенд, API, база и Redis поднимаются через docker compose up. Сервисы видят друг друга по имени: db:3306.',
    visual: tree('docker compose up', '  web|порт 5173', '  api|порт 3000, видит db и redis', '  db|MySQL, том db_data', '  redis|кэш и очереди'),
    docsUrl: [dockerDocs('compose/')],
    codeExample: `services:
  api:
    build: ./api
    ports: ["3000:3000"]
    environment:
      DB_HOST: db
  db:
    image: mysql:8.4
    environment:
      MYSQL_ROOT_PASSWORD: \${DB_PASSWORD}`,
  },
  'docker-09': {
    level: 'Middle',
    correct: 'healthcheck у базы и depends_on с условием service_healthy у API',
    distractors: [
      'Обычный depends_on: он сам ждёт, пока база начнёт принимать запросы',
      'Команда sleep 30 перед запуском API: база всегда успевает подняться',
      'Порядок сервисов в файле: верхние запускаются раньше тех, что ниже',
    ],
    whyWrong: [
      'Он ждёт лишь запуска контейнера, а не готовности базы.',
      'Время старта разное: иногда не хватит, иногда ждём зря.',
      'Порядок записи в YAML значения не имеет.',
    ],
    hint: 'Запущен и готов к работе — не одно и то же.',
    commonMistake: 'Надеяться только на порядок запуска. База может перезапуститься, поэтому API нужны повторные подключения.',
    interviewPitch: 'Healthcheck проверяет базу, depends_on ждёт service_healthy. И всё равно делаю retry в приложении: база может упасть позже.',
    visual: flow('db стартует|ещё не готова', 'healthcheck|проверка каждые 5 с', 'healthy|принимает запросы', 'api стартует|подключается'),
    docsUrl: [dockerDocs('compose/how-tos/startup-order/')],
    codeExample: `services:
  api:
    depends_on:
      db: { condition: service_healthy }
  db:
    image: mysql:8.4
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
      interval: 5s
      retries: 10`,
  },
  'docker-10': {
    level: 'Middle',
    correct: 'Не работать от root, не класть секреты в образ, брать минимальные свежие образы',
    distractors: [
      'Работать от root ради доступа к файлам, а пароли передавать через ENV в Dockerfile',
      'Всегда брать тег latest и запускать контейнер с флагом privileged для стабильности',
      'Закрыть все порты и отключить логи, остальное Docker защищает по умолчанию',
    ],
    whyWrong: [
      'root опасен при взломе, а ENV остаётся в слоях образа.',
      'privileged почти снимает изоляцию, а latest меняется непредсказуемо.',
      'Без логов не заметить атаку, а по умолчанию процесс идёт от root.',
    ],
    hint: 'Что получит взломщик, если попадёт внутрь контейнера?',
    commonMistake: 'Удалить секрет следующей командой RUN rm. В предыдущем слое он останется.',
    interviewPitch: 'USER не root, минимальный образ с закреплённой версией, секреты снаружи, лимиты ресурсов и сканирование образа в CI.',
    visual: layers('Хост|обновлённый Docker', 'Контейнер|лимиты CPU и памяти, read-only', 'Образ|минимальный, без секретов', 'Процесс|USER node, не root'),
    docsUrl: [dockerDocs('build/building/best-practices/'), dockerDocs('engine/security/')],
    codeExample: `FROM node:22-alpine
WORKDIR /app
COPY --chown=node:node . .
USER node
CMD ["node", "server.js"]`,
  },
};

export const aws: ExtraMap = {
  'aws-01': {
    level: 'Junior',
    correct: 'IaaS — аренда серверов, PaaS — готовая платформа для кода, SaaS — готовое приложение',
    distractors: [
      'IaaS — готовое приложение, PaaS — аренда серверов, SaaS — готовая платформа для кода',
      'IaaS — облако для сайтов, PaaS — для мобильных приложений, SaaS — для баз данных',
      'IaaS — бесплатный тариф, PaaS — оплата по факту, SaaS — помесячная подписка',
    ],
    whyWrong: [
      'Определения перепутаны.',
      'Модели различаются зоной ответственности, а не типом проекта.',
      'Это способы оплаты, а не модели сервиса.',
    ],
    hint: 'Арендовать кухню, заказать полуфабрикат или прийти в ресторан.',
    commonMistake: 'Считать, что в облаке за всё отвечает AWS. Данные и настройки доступа всегда на вас.',
    interviewPitch: 'Чем выше уровень, тем меньше настраиваю сам. EC2 — сам обновляю ОС, Elastic Beanstalk — отдаю код, SaaS — просто пользуюсь.',
    visual: compare('Кто отвечает|IaaS (EC2)|PaaS (Beanstalk)|SaaS', 'Железо|AWS|AWS|поставщик', 'ОС и патчи|вы|AWS|поставщик', 'Код|вы|вы|поставщик', 'Данные и доступы|вы|вы|вы'),
    docsUrl: [awsDocs('whitepapers/latest/aws-overview/types-of-cloud-computing.html')],
    codeExample: `# IaaS: сами настраиваете сервер
ssh ec2-user@server && sudo dnf install docker
# PaaS: отдаёте только код
eb deploy`,
  },
  'aws-02': {
    level: 'Junior',
    correct: 'Виртуальный сервер в облаке; берут, когда нужен полный контроль над ОС',
    distractors: [
      'Хранилище файлов в облаке; берут, когда нужно раздавать картинки и PDF',
      'Запуск отдельных функций без сервера; берут для редких коротких задач',
      'Управляемая база данных; берут, когда не хочется настраивать бэкапы',
    ],
    whyWrong: [
      'Это Amazon S3.',
      'Это AWS Lambda.',
      'Это Amazon RDS.',
    ],
    hint: 'EC2 — Elastic Compute Cloud, ключевое слово compute.',
    commonMistake: 'Открыть SSH на весь интернет (0.0.0.0/0). Лучше Session Manager или доступ с одного адреса.',
    interviewPitch: 'Виртуальная машина с почасовой или посекундной оплатой. Удобна на старте под Docker-хост, но обновления и мониторинг на мне.',
    visual: compare('|EC2|Fargate|Lambda', 'Что даёте|сервер настраиваете сами|контейнер|функцию', 'Обновления ОС|вы|AWS|AWS', 'Когда|полный контроль|контейнеры без серверов|короткие события'),
    docsUrl: [awsDocs('AWSEC2/latest/UserGuide/concepts.html')],
    codeExample: `aws ec2 describe-instances \\
  --filters "Name=tag:project,Values=crm" \\
  --query "Reservations[].Instances[].State.Name"`,
  },
  'aws-03': {
    level: 'Junior',
    correct: 'Хранилище файлов; договоры и вложения отдают по временным подписанным ссылкам',
    distractors: [
      'Хранилище файлов; договоры и вложения отдают по постоянным публичным ссылкам',
      'Реляционная база; договоры и вложения хранят в таблицах вместе со сделками',
      'Диск сервера; договоры и вложения доступны только одному инстансу с API',
    ],
    whyWrong: [
      'Публичная ссылка на договор — это утечка данных.',
      'S3 хранит объекты, SQL-таблиц в нём нет.',
      'Это EBS, диск, подключённый к инстансу.',
    ],
    hint: 'Как дать скачать договор, не делая его публичным?',
    commonMistake: 'Прогонять большие файлы через свой API. Браузер может загрузить их прямо в S3 по подписанной ссылке.',
    interviewPitch: 'Файлы лежат в закрытом бакете, в базе — только ключ. API проверяет права и выдаёт ссылку на несколько минут.',
    visual: flow('Менеджер|хочет скачать PDF', 'API|проверил права', 'Pre-signed URL|живёт 5 минут', 'S3|отдаёт файл напрямую'),
    docsUrl: [awsDocs('AmazonS3/latest/userguide/ShareObjectPreSignedURL.html')],
    codeExample: `const url = await getSignedUrl(
  s3,
  new GetObjectCommand({ Bucket: 'crm-files', Key: 'contracts/42.pdf' }),
  { expiresIn: 300 },
);`,
  },
  'aws-04': {
    level: 'Middle',
    correct: 'RDS берёт на себя бэкапы и отказоустойчивость, база на EC2 дешевле, но всё на вас',
    distractors: [
      'RDS дешевле при любой нагрузке, а база на EC2 сама делает бэкапы и переключается',
      'RDS подходит только для NoSQL, а реляционную базу можно держать лишь на своём EC2',
      'RDS хранит данные в памяти, поэтому быстрее, а база на EC2 сохраняет их на диск',
    ],
    whyWrong: [
      'RDS обычно дороже, а автоматические бэкапы как раз у него.',
      'RDS создан для реляционных баз: MySQL, PostgreSQL и других.',
      'RDS хранит данные на диске. В памяти работает ElastiCache.',
    ],
    hint: 'Кто проснётся ночью, если диск с базой откажет?',
    commonMistake: 'Считать Multi-AZ ускорением чтения. Это резерв на случай аварии, для чтения нужны реплики.',
    interviewPitch: 'Для рабочей CRM — RDS: бэкапы, восстановление на момент времени, Multi-AZ. База в Docker — для разработки и тестов.',
    visual: compare('|RDS|MySQL в Docker на EC2', 'Бэкапы|автоматически|настраиваете сами', 'Сбой сервера|Multi-AZ переключит|восстанавливаете сами', 'Цена|выше|ниже', 'Для чего|продакшен|разработка, тесты'),
    docsUrl: [awsDocs('AmazonRDS/latest/UserGuide/Welcome.html')],
    codeExample: `aws rds restore-db-instance-to-point-in-time \\
  --source-db-instance-identifier crm-prod \\
  --target-db-instance-identifier crm-restored \\
  --restore-time 2026-03-01T10:15:00Z`,
  },
  'aws-05': {
    level: 'Middle',
    correct: 'VPC — своя сеть, подсети бывают открытые и закрытые, Security Group и NACL фильтруют трафик',
    distractors: [
      'VPC — файрвол, Security Group и NACL — подсети, где размещают серверы и базы данных',
      'VPC — общая сеть всех клиентов AWS, закрытая подсеть открывает доступ из интернета',
      'VPC — платный VPN для сотрудников, а подсети делят их по отделам и ролям в компании',
    ],
    whyWrong: [
      'Наоборот: VPC — сеть, а SG и NACL — правила доступа.',
      'VPC изолирована, а закрытая подсеть из интернета недоступна.',
      'VPC — сеть для ресурсов, а не VPN для людей.',
    ],
    hint: 'Дом, комнаты с окнами и без, замки на дверях.',
    commonMistake: 'Путать stateful и stateless: Security Group сама пропустит ответ, в NACL для него нужно правило.',
    interviewPitch: 'Балансировщик — в публичной подсети, API и база — в приватных. База принимает трафик только от Security Group нашего API.',
    visual: svg('aws-vpc'),
    docsUrl: [awsDocs('vpc/latest/userguide/what-is-amazon-vpc.html'), awsDocs('vpc/latest/userguide/vpc-security-groups.html')],
    codeExample: `# База доступна только от Security Group нашего API
aws ec2 authorize-security-group-ingress \\
  --group-id sg-db --protocol tcp --port 3306 \\
  --source-group sg-api`,
  },
  'aws-06': {
    level: 'Middle',
    correct: 'Распределяет запросы между здоровыми серверами и берёт на себя HTTPS',
    distractors: [
      'Хранит копии страниц по всему миру и отдаёт их с ближайшей точки',
      'Добавляет новые серверы при росте нагрузки и удаляет их при спаде',
      'Переводит доменное имя сайта в адрес сервера и продлевает домен',
    ],
    whyWrong: [
      'Это CDN, сервис CloudFront.',
      'Это Auto Scaling, он работает вместе с ALB.',
      'Это DNS, сервис Route 53.',
    ],
    hint: 'Администратор, который ведёт гостей к свободным столикам.',
    commonMistake: 'Хранить сессии в памяти сервера: следующий запрос попадёт на другой инстанс.',
    interviewPitch: 'ALB принимает HTTPS с сертификатом из ACM, проверяет здоровье инстансов и делит трафик. Умеет маршрутизацию по пути: /api и /admin.',
    visual: tree('Браузер|HTTPS :443', '  ALB|сертификат ACM, health checks', '    API 1|здоров, получает запросы', '    API 2|здоров, получает запросы', '    API 3|не отвечает, исключён'),
    docsUrl: [awsDocs('elasticloadbalancing/latest/application/introduction.html')],
    codeExample: `app.get('/health', async (req, res) => {
  const ok = await db.ping().then(() => true, () => false);
  res.sendStatus(ok ? 200 : 503);
});`,
  },
  'aws-07': {
    level: 'Middle',
    correct: 'Policy — правила, User — человек с постоянным доступом, Role — временные права',
    distractors: [
      'Policy — временные права, User — правила, Role — человек с постоянным доступом',
      'Policy — журнал действий, User — учётная запись базы, Role — должность в компании',
      'Policy, User и Role — три уровня доступа: чтение, запись и администрирование',
    ],
    whyWrong: [
      'Определения перепутаны.',
      'Журнал действий ведёт CloudTrail, а Role выдают и сервисам.',
      'Уровень доступа описывает содержимое Policy.',
    ],
    hint: 'Инструкция, постоянный сотрудник и гостевой пропуск.',
    commonMistake: 'Положить ключи IAM User в .env на сервере. Серверу нужна роль.',
    interviewPitch: 'Policy описывает, что можно. Приложению даю Role: ключи временные и меняются сами. Принцип — минимум прав.',
    visual: flow('Policy|разрешено s3:GetObject', 'Role|к ней привязана policy', 'ECS-задача|получает роль', 'S3|доступ с временными ключами'),
    docsUrl: [awsDocs('IAM/latest/UserGuide/id_roles.html'), awsDocs('IAM/latest/UserGuide/best-practices.html')],
    codeExample: `{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": ["s3:GetObject"],
    "Resource": "arn:aws:s3:::crm-files/contracts/*"
  }]
}`,
  },
  'aws-08': {
    level: 'Junior',
    correct: 'В Secrets Manager или Parameter Store с типом SecureString',
    distractors: [
      'В файле .env, который добавлен в закрытый репозиторий',
      'В переменных фронтенда, которые подставляет сборщик',
      'В теге Docker-образа, доступного только внутри команды',
    ],
    whyWrong: [
      'Секрет останется в истории Git у всех, кто клонировал проект.',
      'Всё, что попало в бандл, видно любому посетителю.',
      'Теги видны всем, кто имеет доступ к реестру.',
    ],
    hint: 'Секрет не должен попасть ни в Git, ни в образ, ни в браузер.',
    commonMistake: 'Удалить ключ из кода новым коммитом и успокоиться. Он остался в истории, его нужно перевыпустить.',
    interviewPitch: 'Secrets Manager — когда нужна автоматическая ротация, Parameter Store — проще и дешевле. Доступ приложение получает через роль.',
    visual: compare('|Secrets Manager|Parameter Store', 'Шифрование|KMS|KMS для SecureString', 'Автоматическая ротация|встроена|нет', 'Цена|за каждый секрет|стандартные параметры бесплатны'),
    docsUrl: [awsDocs('secretsmanager/latest/userguide/intro.html'), awsDocs('systems-manager/latest/userguide/systems-manager-parameter-store.html')],
    codeExample: `const { SecretString } = await client.send(
  new GetSecretValueCommand({ SecretId: 'crm/prod/db' }),
);
const { password } = JSON.parse(SecretString);`,
  },
  'aws-09': {
    level: 'Junior',
    correct: 'Собирает логи и метрики и присылает тревогу, когда показатель вышел за порог',
    distractors: [
      'Записывает, кто и какое действие выполнил в аккаунте, для проверок безопасности',
      'Раздаёт статические файлы с серверов, ближайших к пользователю, и ускоряет сайт',
      'Описывает инфраструктуру в файлах и создаёт ресурсы по шаблону одной командой',
    ],
    whyWrong: [
      'Это CloudTrail.',
      'Это CloudFront.',
      'Это CloudFormation.',
    ],
    hint: 'Много сервисов начинаются на Cloud. Этот «смотрит».',
    commonMistake: 'Настроить тревоги на всё подряд. На сотое письмо никто не отреагирует.',
    interviewPitch: 'Логи, метрики и тревоги в одном месте. Для CRM слежу за долей 5xx, временем ответа и местом на диске базы, тревога уходит в чат.',
    visual: flow('API и база|пишут метрики', 'CloudWatch|хранит и строит графики', 'Alarm|5xx больше 1%', 'SNS|сообщение дежурному'),
    docsUrl: [awsDocs('AmazonCloudWatch/latest/monitoring/WhatIsCloudWatch.html')],
    codeExample: `console.log(JSON.stringify({
  level: 'error', route: '/api/deals', status: 500, ms: 812,
})); // структурированный лог легко искать`,
  },
  'aws-10': {
    level: 'Middle',
    correct: 'Убрать неиспользуемое, подобрать размер серверов, раздавать статику через CDN',
    distractors: [
      'Взять самые мощные серверы с запасом, чтобы потом не платить за расширение',
      'Отключить бэкапы и мониторинг, потому что они составляют основную часть счёта',
      'Держать все файлы на диске EC2, потому что хранение в S3 всегда стоит дороже',
    ],
    whyWrong: [
      'За простаивающую мощность тоже платят, а размер легко изменить.',
      'Экономия небольшая, а потеря данных обойдётся дороже.',
      'Диски EBS за гигабайт обычно дороже S3.',
    ],
    hint: 'За что вы платите, но чем не пользуетесь?',
    commonMistake: 'Начать оптимизацию без бюджета и тегов: непонятно, какой проект сколько тратит.',
    interviewPitch: 'Сначала теги, Budgets и Cost Explorer, чтобы видеть расходы. Потом удаляю лишнее, подбираю размер, включаю CloudFront и lifecycle в S3.',
    visual: flow('Увидеть|теги, Budgets', 'Удалить|старые снапшоты, IP', 'Подобрать|размер серверов', 'Кэшировать|CloudFront', 'Закрепить|Savings Plans'),
    docsUrl: [awsDocs('wellarchitected/latest/cost-optimization-pillar/welcome.html')],
    codeExample: `{
  "Rules": [{
    "ID": "old-exports",
    "Status": "Enabled",
    "Filter": { "Prefix": "exports/" },
    "Transitions": [{ "Days": 30, "StorageClass": "STANDARD_IA" }],
    "Expiration": { "Days": 180 }
  }]
}`,
  },
};

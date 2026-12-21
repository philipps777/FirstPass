export const SQL_SCHEMA = `CREATE TABLE managers (id INTEGER PRIMARY KEY, name TEXT, department TEXT);
CREATE TABLE companies (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
CREATE TABLE deals (
  id INTEGER PRIMARY KEY, title TEXT, company_id INTEGER, manager_id INTEGER,
  stage TEXT, amount INTEGER, created_at TEXT, deleted_at TEXT
);
CREATE TABLE contacts (id INTEGER PRIMARY KEY, name TEXT, email TEXT);`;

export const SQL_DATA = `INSERT INTO managers VALUES (1,'Анна','Север'),(2,'Олег','Север'),(3,'Мария','Юг');
INSERT INTO companies VALUES (1,'Альфа','Москва'),(2,'Вектор','Казань'),(3,'Орион','Москва'),(4,'Сфера','Томск');
INSERT INTO deals VALUES
 (1,'Внедрение',1,1,'won',250000,'2026-01-10',NULL),
 (2,'Поддержка',1,1,'new',80000,'2026-01-15',NULL),
 (3,'Аудит',2,2,'won',120000,'2026-01-20',NULL),
 (4,'Обучение',2,2,'lost',60000,'2026-02-01',NULL),
 (5,'Интеграция',3,3,'new',310000,'2026-02-05',NULL),
 (6,'Дубль заявки',3,3,'new',310000,'2026-02-06','2026-02-07'),
 (7,'Лицензии',2,1,'talks',150000,'2026-02-10',NULL),
 (8,'Старый проект',1,2,'lost',90000,'2025-11-01','2025-12-01');
INSERT INTO contacts VALUES (1,'Иван','ivan@alfa.ru'),(2,'Иван П.','IVAN@alfa.ru'),(3,'Ольга','olga@vector.ru'),(4,'Пётр','petr@orion.ru'),(5,'Ольга С.','Olga@Vector.ru'),(6,'И. Петров','ivan@alfa.ru');`;

/** Второй набор данных: ловит решения, подогнанные под видимые строки. */
export const SQL_HIDDEN = `INSERT INTO managers VALUES (1,'Ева','Запад'),(2,'Глеб','Восток'),(3,'Нина','Запад'),(4,'Без сделок','Юг');
INSERT INTO companies VALUES (10,'Луч','Пермь'),(11,'Маяк','Омск'),(12,'Парус','Сочи'),(13,'Компас','Тула');
INSERT INTO deals VALUES
 (21,'А',10,1,'won',100000,'2026-01-01',NULL),
 (22,'Б',10,1,'won',100001,'2026-01-02',NULL),
 (23,'В',11,2,'won',200000,'2026-01-03',NULL),
 (24,'Г',11,2,'won',900000,'2026-01-04','2026-01-05'),
 (25,'Д',12,3,'lost',500000,'2026-01-05','2026-01-06'),
 (26,'Е',10,3,'lost',70000,'2026-01-06',NULL),
 (27,'Ж',11,3,'new',100500,'2026-01-07',NULL),
 (28,'З',10,2,'new',400000,'2026-01-08',NULL);
INSERT INTO contacts VALUES (1,'A','a@x.ru'),(2,'B','b@x.ru'),(3,'C','B@X.RU');`;

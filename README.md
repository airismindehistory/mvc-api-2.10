# Практична робота 2.10 — Автопрокат

Варіант № 6. API використовує перевірену конфігурацію, захисні заголовки, CORS, публічний health check і плавну зупинку. Окреме бізнес-правило обмежує тривалість оренди.

## Варіант 6 — прострочені оренди

Оренда прострочена, якщо дата `endDate` минула, а статус — `reserved` або `active`. Вебклієнт підсвічує такі записи та показує їх кількість серед оренд на поточній сторінці з урахуванням фільтра за статусом.

## Локальний запуск

Потрібні Node.js 20.19+ і MongoDB. Заповніть `.env` за зразком `.env.example`, використовуючи навчальну базу `autopark_210_practice`.

```powershell
npm.cmd ci
npm.cmd run seed
npm.cmd run dev
```

Seed замінює дані в зазначеній навчальній базі. Для вже заповненої бази достатньо `npm.cmd run dev`. Публічний health check локально доступний за `http://localhost:3030/health`. На платформі `npm start` бере конфігурацію зі змінних процесу.

Форма входу доступна на [головній сторінці](http://localhost:3030/). Swagger UI доступний на [локальному сервері](http://localhost:3030/docs/). Специфікація доступна за шляхом `/openapi.json`.

## Змінні

| Назва | Призначення та значення за замовчуванням |
| --- | --- |
| `NODE_ENV` | `development`, `test` або `production`. Типово `development` |
| `PORT` | Ціле від 1 до 65535. Типово 3000, у локальному прикладі 3030 |
| `MONGODB_URI` | Обов’язковий URI MongoDB |
| `JWT_SECRET` | Обов’язковий секрет від 32 символів. Окремий для production |
| `JWT_EXPIRES_IN` | Термін дії токена, типово `1h` |
| `BCRYPT_ROUNDS` | Ціле від 4 до 15. Типово 10, на production щонайменше 10 |
| `CORS_ORIGIN` | Дозволені адреси через кому. На production `*` заборонено |
| `LOG_LEVEL` | `debug`, `info`, `warn` або `error`. Типово `info` |
| `MAX_RENTAL_DAYS` | Ціле від 1 до 365. Типово 30. Перевищення дає 400 |
| `SEED_PASSWORD` | Пароль навчальних акаунтів production. Використовується лише під час seed |

Значення `MONGODB_URI`, `JWT_SECRET` і `SEED_PASSWORD` зберігаються поза Git. Під час помилки конфігурації сервер виводить назви полів без їхніх значень.

## Render і Atlas

[Вебклієнт](https://mvc-api-2-10.onrender.com/) · [Swagger UI](https://mvc-api-2-10.onrender.com/docs/) · [Стан сервісу](https://mvc-api-2-10.onrender.com/health)

1. Створіть окрему навчальну базу `autopark_210_prod` і окремого користувача Atlas із правом `readWrite` лише на цю базу. Дозвольте мережевий доступ із вихідних адрес сервісу Render.
2. Підготуйте локальний `.env.production` з окремими URI й секретом JWT, `NODE_ENV=production`, явним CORS origin та `SEED_PASSWORD`. Скрипт перевіряє назву бази й відмовляється виконувати запис без `--force` та пароля.
3. Для заповнення тільки цієї навчальної бази виконайте `npm.cmd run seed:prod -- --force`. Seed замінює наявні записи в навчальних колекціях.
4. Створіть Render Web Service з гілки `main`. Виберіть Docker та задайте шлях перевірки стану `/health`. Задайте змінні production в панелі Render. `PORT` задає платформа, а `SEED_PASSWORD` потрібен лише локально.
5. Відкрийте публічну сторінку `/` і Swagger `/docs/`. Перевірте `GET /health` і `GET /api/rentals` без JWT. Очікувані коди — 200 і 401.

## Postman

Імпортуйте [колекцію 2.10](postman/Autopark-2.10.postman_collection.json) та середовища [Local](postman/Local-2.10.postman_environment.json) і [Production](postman/Production-2.10.postman_environment.json). Для Production заповніть `baseUrl`, `rootUrl`, `allowedOrigin`, `maxRentalDays` та локальні значення `adminPassword` і `userPassword`. Перед повним прогоном вручну надішліть запит Health.

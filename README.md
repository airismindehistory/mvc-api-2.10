# Практична робота 2.8 — Автопрокат

Варіант № 6. API використовує перевірену конфігурацію, захисні заголовки, CORS, публічний health check і плавну зупинку. Окреме бізнес-правило обмежує тривалість оренди.

## Локальний запуск

Потрібні Node.js 20.19+ і MongoDB. Заповніть `.env` за зразком `.env.example`, використовуючи навчальну базу `autopark_28_practice`.

```powershell
npm.cmd ci
npm.cmd run seed
npm.cmd run dev
```

Seed замінює дані в зазначеній навчальній базі. Для вже заповненої бази достатньо `npm.cmd run dev`. Публічний health check локально доступний за `http://localhost:3028/health`. На платформі `npm start` бере конфігурацію зі змінних процесу.

## Змінні

| Назва | Призначення та значення за замовчуванням |
| --- | --- |
| `NODE_ENV` | `development`, `test` або `production`. Типово `development` |
| `PORT` | Ціле від 1 до 65535. Типово 3000, у локальному прикладі 3028 |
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

1. Створіть окрему навчальну базу `autopark_28_prod` і окремого користувача Atlas із правом `readWrite` лише на цю базу. Дозвольте мережевий доступ із вихідних адрес сервісу Render.
2. Підготуйте локальний `.env.production` з окремими URI й секретом JWT, `NODE_ENV=production`, явним CORS origin та `SEED_PASSWORD`. Скрипт перевіряє назву бази й відмовляється виконувати запис без `--force` та пароля.
3. Для заповнення тільки цієї навчальної бази виконайте `npm.cmd run seed:prod -- --force`. Seed замінює наявні записи в навчальних колекціях.
4. Створіть Render Web Service з гілки `main`. Команда збірки `npm ci`, запуску `npm start`, шлях перевірки стану `/health`. Задайте змінні production в панелі Render. `PORT` задає платформа, а `SEED_PASSWORD` потрібен лише локально.
5. Перевірте публічний `GET /health` і `GET /api/rentals` без JWT. Очікувані коди — 200 і 401. Публічний API працює на [Render](https://mvc-api-2-8.onrender.com/health). Сервіс використовує Dockerfile і базу autopark_28_prod в Atlas.

## Postman

Імпортуйте [колекцію 2.8](postman/Autopark-2.8.postman_collection.json) та середовища [Local](postman/Local-2.8.postman_environment.json) і [Production](postman/Production-2.8.postman_environment.json). Для Production заповніть `baseUrl`, `rootUrl`, `allowedOrigin`, `maxRentalDays` та локальні значення `adminPassword` і `userPassword`. Перед повним прогоном вручну надішліть запит Health.

Через Newman на локальному сервері пройшли **143 запити й 260 перевірок** у режимі development та стільки ж у режимі production. Обидва прогони використовували навчальну базу `autopark_28_practice` в Atlas і зберегли її початковий стан. Перевірено 503 за відсутності з’єднання з MongoDB, а також 201 на ліміті оренди й 400 при перевищенні. На публічному URL Render також пройшли 143 запити й 260 перевірок без помилок. Після прогону в базі production залишилися вихідні 3 автомобілі, 25 оренд і 2 клієнти.

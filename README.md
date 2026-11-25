# Практична робота 2.2. Варіант 6 — Автопрокат

API повертає відомості про автомобілі та періоди їх оренди. Кожна оренда пов’язана з автомобілем полем `carId`.

## Запуск

Потрібен Node.js 20 або новіший.

```sh
npm ci
npm start
curl http://localhost:3000/api/cars
```

`npm run dev` запускає сервер із автоматичним перезапуском. Порт за замовчуванням — 3000, його можна змінити через `PORT`.

## Структура проєкту

```text
mvc-api/
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
├── data/
│   ├── cars.json
│   └── rentals.json
└── src/
    ├── app.js          # Складання Express-застосунку
    ├── server.js       # Запуск сервера
    ├── config/        # Налаштування порту
    ├── routes/        # Зіставлення шляхів із контролерами
    ├── controllers/   # Читання параметрів, формування JSON-відповідей
    ├── services/      # Перевірка існування записів, відбір оренд
    ├── repositories/  # Вибір сховища для кожного ресурсу
    ├── storage/       # Читання та послідовний запис JSON
    ├── middlewares/   # Обробка невідомих маршрутів і помилок
    └── utils/         # Клас AppError
```

## Шлях запиту

Для `GET /api/cars/c1` Express передає запит маршрутизатору `/api`, який обирає маршрутизатор `/cars`. Обробник `GET /:id` викликає `getCarById(req, res)`. Контролер передає `req.params.id` у `carService.getById(id)`, сервіс викликає `carRepository.findById(id)`, а JSON-сховище читає `data/cars.json` через `readItems`. Контролер повертає знайдений запис у полі `data`. Якщо запису немає, сервіс кидає `AppError` і Express передає її в `errorHandler`.

## Перевірка через curl

У таблиці наведено отримані HTTP-статуси й тіла відповідей.

| Запит | HTTP | Вивід curl |
| --- | --- | --- |
| GET /api/cars | 200 | `{"data":[{"id":"c1","brand":"Toyota","model":"Corolla","year":2022},{"id":"c2","brand":"Volkswagen","model":"Golf","year":2021}]}` |
| GET /api/cars/c1 | 200 | `{"data":{"id":"c1","brand":"Toyota","model":"Corolla","year":2022}}` |
| GET /api/cars/unknown | 404 | `{"error":{"message":"Автомобіль з id \"unknown\" не знайдено"}}` |
| GET /api/rentals | 200 | `{"data":[{"id":"r1","carId":"c1","startDate":"2026-11-20","endDate":"2026-11-23"},{"id":"r2","carId":"c1","startDate":"2026-11-24","endDate":"2026-11-27"}]}` |
| GET /api/rentals/r1 | 200 | `{"data":{"id":"r1","carId":"c1","startDate":"2026-11-20","endDate":"2026-11-23"}}` |
| GET /api/rentals/unknown | 404 | `{"error":{"message":"Оренду з id \"unknown\" не знайдено"}}` |
| GET /api/cars/c1/rentals | 200 | `{"data":[{"id":"r1","carId":"c1","startDate":"2026-11-20","endDate":"2026-11-23"},{"id":"r2","carId":"c1","startDate":"2026-11-24","endDate":"2026-11-27"}]}` |
| GET /api/cars/c2 | 200 | `{"data":{"id":"c2","brand":"Volkswagen","model":"Golf","year":2021}}` |
| GET /api/cars/c2/rentals | 200 | `{"data":[]}` |
| GET /api/cars/unknown/rentals | 404 | `{"error":{"message":"Автомобіль з id \"unknown\" не знайдено"}}` |
| GET /api/unknown | 404 | `{"error":{"message":"Маршрут GET /api/unknown не існує"}}` |
| GET /api/cars | 500 | `{"error":{"message":"Внутрішня помилка сервера"}}` |

Для перевірки HTTP 500 файл `cars.json` тимчасово замінено на неповний JSON. Сервер записав `SyntaxError` у лог, клієнт отримав загальне повідомлення. Після відновлення файла повторний запит повернув HTTP 200.


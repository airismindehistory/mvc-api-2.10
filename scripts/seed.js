import mongoose from 'mongoose';
import { env } from '../src/config/env.js';
import { Client } from '../src/models/Client.js';
import { hashPassword } from '../src/utils/password.js';
import { rentalStatuses } from '../src/constants/rental.js';
import { connectDatabase } from '../src/config/db.js';
import { Car } from '../src/models/Car.js';
import { Rental } from '../src/models/Rental.js';

const production = env.NODE_ENV === "production";
const expectsProduction = process.argv.includes("--production");
if (expectsProduction && !production) throw new Error("Для seed:prod потрібен NODE_ENV=production");
const password = production ? env.SEED_PASSWORD : "Password123";
if (production && (!process.argv.includes("--force") || !password || password.length < 12 || Buffer.byteLength(password) > 72)) {
  throw new Error("Production-seed потребує --force і SEED_PASSWORD від 12 символів та до 72 байтів");
}

try {
  await connectDatabase();
  const dbName = mongoose.connection.name;
  const expected = production ? 'autopark_210_prod' : 'autopark_210_practice';
  if (dbName !== expected) {
    throw new Error('Для seed використайте навчальну базу ' + expected);
  }
  await Promise.all([Car.init(), Rental.init(), Client.init()]);
  await Rental.deleteMany({});
  await Car.deleteMany({});
  await Client.deleteMany({});

  const clients = await Client.insertMany(await Promise.all([
    { name: "Олена", email: "olena@example.com", role: "admin" },
    { name: "Іван", email: "ivan@example.com", role: "user" },
  ].map(async client => ({ ...client, passwordHash: await hashPassword(password) }))));

  const cars = await Car.insertMany([
    { plate: 'AA1234BB', brand: 'Toyota', model: 'Corolla', year: 2022, dailyRate: 1200 },
    { plate: 'KA5678CC', brand: 'Volkswagen', model: 'Golf', year: 2021, dailyRate: 1100 },
    { plate: 'BC4321DD', brand: 'Skoda', model: 'Octavia', year: 2023, dailyRate: 1350 },
  ]);
  const rentals = Array.from({ length: 25 }, (_, index) => {
    const car = cars[index % cars.length];
    return {
      title: index === 0 ? 'Тестова оренда Postman' : 'Оренда ' + String(index + 1).padStart(2, '0'),
      ownerId: clients[index % clients.length].id,
      carId: car.id,
      startDate: new Date(Date.UTC(2026, 10, 1 + index * 3)),
      endDate: new Date(Date.UTC(2026, 10, 3 + index * 3)),
      status: rentalStatuses[index % rentalStatuses.length],
      extras: index % 2 === 0 ? ['GPS', 'Дитяче крісло'] : [],
      totalPrice: car.dailyRate * 2,
    };
  });
  await Rental.insertMany(rentals);
  console.log(`Створено ${cars.length} автомобілі та ${rentals.length} оренд`);
} finally {
  await mongoose.disconnect();
}

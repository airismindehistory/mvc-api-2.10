import mongoose from 'mongoose';
import { rentalStatuses } from '../src/constants/rental.js';
import { connectDatabase } from '../src/config/db.js';
import { Car } from '../src/models/Car.js';
import { Rental } from '../src/models/Rental.js';

try {
  await connectDatabase();
  const dbName = mongoose.connection.name;
  if (dbName !== 'autopark_24_practice') {
    throw new Error('Для seed використайте навчальну базу autopark_24_practice');
  }
  await Promise.all([Car.init(), Rental.init()]);
  await Rental.deleteMany({});
  await Car.deleteMany({});

  const cars = await Car.insertMany([
    { plate: 'AA1234BB', brand: 'Toyota', model: 'Corolla', year: 2022, dailyRate: 1200 },
    { plate: 'KA5678CC', brand: 'Volkswagen', model: 'Golf', year: 2021, dailyRate: 1100 },
    { plate: 'BC4321DD', brand: 'Skoda', model: 'Octavia', year: 2023, dailyRate: 1350 },
  ]);
  const statuses = ['completed', 'active', 'reserved', 'cancelled'];
  const rentals = Array.from({ length: 25 }, (_, index) => {
    const car = cars[index % cars.length];
    return {
      title: index === 0 ? 'Тестова оренда Postman' : 'Оренда ' + String(index + 1).padStart(2, '0'),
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

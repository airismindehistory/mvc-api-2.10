import { carRepository } from '../repositories/carRepository.js';
import { AppError } from '../utils/AppError.js';
import { rentalService } from './rentalService.js';

async function getById(id) {
  const car = await carRepository.findById(id);
  if (!car) throw new AppError(404, `Автомобіль з id "${id}" не знайдено`);
  return car;
}

export const carService = {
  getAll() {
    return carRepository.readAll();
  },
  getById,
  async getRentals(id) {
    await getById(id);
    return rentalService.getByCarId(id);
  },
};

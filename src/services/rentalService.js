import { rentalRepository } from '../repositories/rentalRepository.js';
import { AppError } from '../utils/AppError.js';

export const rentalService = {
  getAll() {
    return rentalRepository.readAll();
  },
  async getById(id) {
    const rental = await rentalRepository.findById(id);
    if (!rental) throw new AppError(404, `Оренду з id "${id}" не знайдено`);
    return rental;
  },
  async getByCarId(carId) {
    const rentals = await rentalRepository.readAll();
    return rentals.filter((rental) => rental.carId === carId);
  },
};

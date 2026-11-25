import { rentalRepository } from '../repositories/rentalRepository.js';
import { AppError } from '../utils/AppError.js';

export const rentalService = {
  getAll() {
    return rentalRepository.readAllPopulated();
  },
  async getById(id) {
    const rental = await rentalRepository.findById(id);
    if (!rental) throw new AppError(404, `Оренду з id "${id}" не знайдено`);
    return rental;
  },
  getStats() { return rentalRepository.getStats(); },
  async getByCarId(carId) {
    const rentals = await rentalRepository.readAll();
    return rentals.filter((rental) => String(rental.carId) === carId);
  },
};

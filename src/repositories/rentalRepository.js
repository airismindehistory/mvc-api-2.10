import { Rental } from '../models/Rental.js';
import { createMongoRepository } from './mongoRepository.js';

export const rentalRepository = {
  ...createMongoRepository(Rental, 'carId'),
  getStats() {
    return Rental.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
      { $project: { _id: 0, status: '$_id', count: 1 } },
    ]);
  },
};

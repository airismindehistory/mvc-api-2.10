import { Rental } from '../models/Rental.js';
import { createMongoRepository } from './mongoRepository.js';

function buildFilter({ carId, status, search, ownerId }) {
  const filter = {};
  if (ownerId) filter.ownerId = ownerId;
  if (carId) filter.carId = carId;
  if (status) filter.status = status;
  if (search) {
    filter.title = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  }
  return filter;
}

export const rentalRepository = {
  ...createMongoRepository(Rental, 'carId', buildFilter),
  countByOwnerId(ownerId) {
    return Rental.countDocuments({ ownerId });
  },
  countByCarId(carId) {
    return Rental.countDocuments({ carId });
  },
  getStats() {
    return Rental.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
      { $project: { _id: 0, status: '$_id', count: 1 } },
    ]);
  },
};

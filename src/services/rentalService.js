import { carRepository } from '../repositories/carRepository.js';
import { rentalRepository } from '../repositories/rentalRepository.js';
import { AppError } from '../utils/AppError.js';
import { buildMeta } from '../utils/listQuery.js';
import { datesAreOrdered, dateOrderMessage } from '../validation/rental.js';


const putDefaults = { status: 'reserved', extras: [], notes: null };

async function ensureCarExists(carId) {
  if (!await carRepository.findById(carId)) {
    throw AppError.badRequest(`Автомобіль з id "${carId}" не знайдено`);
  }
}

function rentalNotFound(id) {
  return AppError.notFound(`Оренду з id "${id}" не знайдено`);
}

async function updateOrThrow(id, changes) {
  const rental = await rentalRepository.update(id, changes);
  if (!rental) throw rentalNotFound(id);
  return rental;
}

export const rentalService = {
  async getAll({ page, limit, sort, status, search, carId }, parentId) {
    const criteria = { status, search, carId: parentId ?? carId };
    const { items, total } = await rentalRepository.findMany({ criteria, sort, page, limit });
    return { items, meta: buildMeta(total, page, limit) };
  },
  async getById(id) {
    const rental = await rentalRepository.findById(id);
    if (!rental) throw rentalNotFound(id);
    return rental;
  },
  async create(body) {
    await ensureCarExists(body.carId);
    return rentalRepository.create(body);
  },
  async replace(id, body) {
    await ensureCarExists(body.carId);
    return updateOrThrow(id, { ...putDefaults, ...body });
  },
  async patch(id, changes) {
    if (changes.carId !== undefined) await ensureCarExists(changes.carId);
    const { startDate, endDate } = changes;
    if ((startDate === undefined) !== (endDate === undefined)) {
      const current = await rentalRepository.findById(id);
      if (!current) throw rentalNotFound(id);
      if (!datesAreOrdered(startDate ?? current.startDate, endDate ?? current.endDate)) {
        throw AppError.badRequest('Помилка валідації даних', [
          { field: 'endDate', message: dateOrderMessage },
        ]);
      }
    }
    return updateOrThrow(id, changes);
  },
  async remove(id) {
    if (!await rentalRepository.remove(id)) throw rentalNotFound(id);
  },
  getStats() {
    return rentalRepository.getStats();
  },
};

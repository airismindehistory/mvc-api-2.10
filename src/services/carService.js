import { carRepository } from '../repositories/carRepository.js';
import { rentalRepository } from '../repositories/rentalRepository.js';
import { AppError } from '../utils/AppError.js';
import { buildMeta } from '../utils/listQuery.js';


function carNotFound(id) {
  return AppError.notFound(`Автомобіль з id "${id}" не знайдено`);
}

async function getById(id) {
  const car = await carRepository.findById(id);
  if (!car) throw carNotFound(id);
  return car;
}

export const carService = {
  async getAll({ page, limit, sort }) {
    const { items, total } = await carRepository.findMany({ sort, page, limit });
    return { items, meta: buildMeta(total, page, limit) };
  },
  getById,
  async patch(id, body) {
    const car = await carRepository.update(id, body);
    if (!car) throw carNotFound(id);
    return car;
  },
  async remove(id) {
    await getById(id);
    const count = await rentalRepository.countByCarId(id);
    if (count > 0) {
      throw new AppError(409, `Автомобіль не видалено: кількість пов’язаних оренд — ${count}`);
    }
    if (!await carRepository.remove(id)) throw carNotFound(id);
  },
  create(body) {
    return carRepository.create(body);
  },
};

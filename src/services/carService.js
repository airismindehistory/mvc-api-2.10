import { carRepository } from '../repositories/carRepository.js';
import { rentalRepository } from '../repositories/rentalRepository.js';
import { AppError } from '../utils/AppError.js';
import { buildMeta, parsePagination, parseSort } from '../utils/listQuery.js';
import { pick } from '../utils/pick.js';
import { pickUpdate } from '../utils/pickUpdate.js';

const sortFields = ['brand', 'model', 'year', 'dailyRate', 'createdAt'];
const writableFields = ['plate', 'brand', 'model', 'year', 'dailyRate', 'available'];

function carNotFound(id) {
  return AppError.notFound(`Автомобіль з id "${id}" не знайдено`);
}

async function getById(id) {
  const car = await carRepository.findById(id);
  if (!car) throw carNotFound(id);
  return car;
}

export const carService = {
  async getAll(query) {
    const { page, limit } = parsePagination(query);
    const sort = parseSort(query.sort, sortFields, 'brand');
    const { items, total } = await carRepository.findMany({ sort, page, limit });
    return { items, meta: buildMeta(total, page, limit) };
  },
  getById,
  async patch(id, body) {
    const car = await carRepository.update(id, pickUpdate(body, writableFields));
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
    return carRepository.create(pick(body, writableFields));
  },
};

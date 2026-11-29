import { carRepository } from '../repositories/carRepository.js';
import { AppError } from '../utils/AppError.js';
import { buildMeta, parsePagination, parseSort } from '../utils/listQuery.js';
import { pick } from '../utils/pick.js';
import { pickUpdate } from '../utils/pickUpdate.js';

const sortFields = ['brand', 'model', 'year', 'dailyRate', 'createdAt'];
const writableFields = ['plate', 'brand', 'model', 'year', 'dailyRate', 'available'];

export const carService = {
  async getAll(query) {
    const { page, limit } = parsePagination(query);
    const sort = parseSort(query.sort, sortFields, 'brand');
    const { items, total } = await carRepository.findMany({ sort, page, limit });
    return { items, meta: buildMeta(total, page, limit) };
  },
  async getById(id) {
    const car = await carRepository.findById(id);
    if (!car) throw AppError.notFound(`Автомобіль з id "${id}" не знайдено`);
    return car;
  },
  async patch(id, body) {
    const car = await carRepository.update(id, pickUpdate(body, writableFields));
    if (!car) throw AppError.notFound(`Автомобіль з id "${id}" не знайдено`);
    return car;
  },
  create(body) {
    return carRepository.create(pick(body, writableFields));
  },
};

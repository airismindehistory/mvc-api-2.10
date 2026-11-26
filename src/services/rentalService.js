import { rentalStatuses } from '../constants/rental.js';
import { carRepository } from '../repositories/carRepository.js';
import { rentalRepository } from '../repositories/rentalRepository.js';
import { AppError } from '../utils/AppError.js';
import { asString, buildMeta, parsePagination, parseSort } from '../utils/listQuery.js';
import { isObjectId } from '../utils/objectId.js';
import { pick } from '../utils/pick.js';

const sortFields = ['createdAt', 'title', 'startDate', 'endDate', 'status', 'totalPrice'];
const createFields = ['title', 'carId', 'startDate', 'endDate', 'status', 'extras', 'totalPrice'];

export const rentalService = {
  async getAll(query, carId) {
    const { page, limit } = parsePagination(query);
    const sort = parseSort(query.sort, sortFields, '-createdAt');
    const status = asString(query.status, 'status');
    if (status && !rentalStatuses.includes(status)) {
      throw AppError.badRequest(`Невідомий статус "${status}". Дозволено: ${rentalStatuses.join(', ')}`);
    }
    const criteria = { status, carId, search: asString(query.search, 'search') };
    const { items, total } = await rentalRepository.findMany({ criteria, sort, page, limit });
    return { items, meta: buildMeta(total, page, limit) };
  },
  async getById(id) {
    const rental = await rentalRepository.findById(id);
    if (!rental) throw AppError.notFound(`Оренду з id "${id}" не знайдено`);
    return rental;
  },
  async create(body) {
    const data = pick(body, createFields);
    if (data.carId !== undefined && data.carId !== null) {
      if (!isObjectId(data.carId)) {
        throw AppError.badRequest('Некоректний ідентифікатор автомобіля');
      }
      if (!await carRepository.findById(data.carId)) {
        throw AppError.badRequest(`Автомобіль з id "${data.carId}" не знайдено`);
      }
    }
    return rentalRepository.create(data);
  },
  getStats() {
    return rentalRepository.getStats();
  },
};

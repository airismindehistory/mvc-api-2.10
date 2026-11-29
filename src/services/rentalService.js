import { rentalStatuses } from '../constants/rental.js';
import { carRepository } from '../repositories/carRepository.js';
import { rentalRepository } from '../repositories/rentalRepository.js';
import { AppError } from '../utils/AppError.js';
import { asString, buildMeta, parsePagination, parseSort } from '../utils/listQuery.js';
import { isObjectId } from '../utils/objectId.js';
import { pick } from '../utils/pick.js';
import { pickUpdate } from '../utils/pickUpdate.js';

const sortFields = ['createdAt', 'title', 'startDate', 'endDate', 'status', 'totalPrice'];
const writableFields = ['title', 'carId', 'startDate', 'endDate', 'status', 'extras', 'totalPrice', 'notes'];

const requiredFields = ['title', 'carId', 'startDate', 'endDate', 'totalPrice'];
const putDefaults = { status: 'reserved', extras: [], notes: null };

async function ensureCarExists(carId) {
  if (!isObjectId(carId)) {
    throw AppError.badRequest('Некоректний ідентифікатор автомобіля', [
      { field: 'carId', message: 'Потрібен дійсний ідентифікатор автомобіля' },
    ]);
  }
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
    if (!rental) throw rentalNotFound(id);
    return rental;
  },
  async create(body) {
    const data = pick(body, writableFields);
    if (data.carId != null) await ensureCarExists(data.carId);
    return rentalRepository.create(data);
  },
  async replace(id, body) {
    const fields = pick(body ?? {}, writableFields);
    const missing = requiredFields.filter((field) => fields[field] == null);
    if (missing.length) {
      throw AppError.badRequest('Для PUT потрібні всі обов’язкові поля',
        missing.map((field) => ({ field, message: 'Поле є обов’язковим' })));
    }
    await ensureCarExists(fields.carId);
    return updateOrThrow(id, { ...putDefaults, ...fields });
  },
  async patch(id, body) {
    const changes = pickUpdate(body, writableFields);
    if (Object.hasOwn(changes, 'carId')) await ensureCarExists(changes.carId);
    return updateOrThrow(id, changes);
  },
  async remove(id) {
    if (!await rentalRepository.remove(id)) throw rentalNotFound(id);
  },
  getStats() {
    return rentalRepository.getStats();
  },
};

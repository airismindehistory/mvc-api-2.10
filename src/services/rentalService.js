import { env } from '../config/env.js';
import { clientRepository } from '../repositories/clientRepository.js';
import { isAdmin } from '../utils/access.js';
import { carRepository } from '../repositories/carRepository.js';
import { rentalRepository } from '../repositories/rentalRepository.js';
import { AppError } from '../utils/AppError.js';
import { buildMeta } from '../utils/listQuery.js';
import { datesAreOrdered, dateOrderMessage } from '../validation/rental.js';


const putDefaults = { status: 'reserved', extras: [], notes: null };

const millisecondsPerDay = 24 * 60 * 60 * 1000;

function ensureRentalDuration(startDate, endDate) {
  if (new Date(endDate) - new Date(startDate) > env.MAX_RENTAL_DAYS * millisecondsPerDay) {
    throw AppError.badRequest('Тривалість оренди перевищує ліміт ' + env.MAX_RENTAL_DAYS + ' днів', [
      { field: 'endDate', message: 'Скоротіть термін оренди' },
    ]);
  }
}

async function ensureCarExists(carId) {
  if (!await carRepository.findById(carId)) {
    throw AppError.badRequest(`Автомобіль з id "${carId}" не знайдено`);
  }
}

function rentalNotFound(id) {
  return AppError.notFound(`Оренду з id "${id}" не знайдено`);
}

function ownershipScope(actor) {
  return isAdmin(actor) ? {} : { ownerId: actor.id };
}

async function updateOrThrow(actor, id, changes) {
  const rental = await rentalRepository.update(id, changes, ownershipScope(actor));
  if (!rental) throw rentalNotFound(id);
  return rental;
}

async function getOwnedRental(actor, id) {
  const rental = await rentalRepository.findById(id);
  if (!rental) throw rentalNotFound(id);
  if (!isAdmin(actor) && String(rental.ownerId) !== actor.id) {
    throw new AppError(403, 'Доступ до чужої оренди заборонено');
  }
  return rental;
}

async function resolveOwner(actor, ownerId, fallback = actor.id) {
  const owner = ownerId ?? fallback;
  if (!isAdmin(actor) && owner !== actor.id) {
    throw new AppError(403, 'Власником оренди можете бути лише ви');
  }
  if (owner !== actor.id && !await clientRepository.findById(owner)) {
    throw AppError.badRequest('Власника оренди не знайдено');
  }
  return owner;
}

export const rentalService = {
  async getAll(actor, { page, limit, sort, status, search, carId, ownerId }, parentId) {
    const criteria = { status, search, carId: parentId ?? carId, ownerId: isAdmin(actor) ? ownerId : actor.id };
    const { items, total } = await rentalRepository.findMany({ criteria, sort, page, limit });
    return { items, meta: buildMeta(total, page, limit) };
  },
  getById: getOwnedRental,
  async create(actor, body) {
    ensureRentalDuration(body.startDate, body.endDate);
    const ownerId = await resolveOwner(actor, body.ownerId);
    await ensureCarExists(body.carId);
    return rentalRepository.create({ ...body, ownerId });
  },
  async replace(actor, id, body) {
    ensureRentalDuration(body.startDate, body.endDate);
    const current = await getOwnedRental(actor, id);
    const ownerId = await resolveOwner(actor, body.ownerId, String(current.ownerId));
    await ensureCarExists(body.carId);
    return updateOrThrow(actor, id, { ...putDefaults, ...body, ownerId });
  },
  async patch(actor, id, changes) {
    const current = await getOwnedRental(actor, id);
    if (changes.ownerId !== undefined) await resolveOwner(actor, changes.ownerId);
    if (changes.carId !== undefined) await ensureCarExists(changes.carId);
    const { startDate, endDate } = changes;
    if ((startDate === undefined) !== (endDate === undefined)) {
      if (!datesAreOrdered(startDate ?? current.startDate, endDate ?? current.endDate)) {
        throw AppError.badRequest('Помилка валідації даних', [
          { field: 'endDate', message: dateOrderMessage },
        ]);
      }
    }
    if (startDate !== undefined || endDate !== undefined) {
      ensureRentalDuration(startDate ?? current.startDate, endDate ?? current.endDate);
    }
    return updateOrThrow(actor, id, changes);
  },
  async remove(actor, id) {
    await getOwnedRental(actor, id);
    if (!await rentalRepository.remove(id, ownershipScope(actor))) throw rentalNotFound(id);
  },
  getStats() {
    return rentalRepository.getStats();
  },
};

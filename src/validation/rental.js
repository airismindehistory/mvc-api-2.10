import { z } from 'zod';
import { rentalStatuses } from '../constants/rental.js';
import { objectId, pagination, partialBody, sortParam, text } from './common.js';

const status = z.enum(rentalStatuses, { error: 'Невідомий статус. Допустимі: ' + rentalStatuses.join(', ') });
const date = z.union([z.iso.date(), z.iso.datetime({ offset: true })], { error: 'Очікується дата ISO 8601' });
export const dateOrderMessage = 'Дата завершення має бути пізнішою за дату початку';

export function datesAreOrdered(startDate, endDate) {
  return new Date(endDate) > new Date(startDate);
}

const body = z.object({
  title: text().trim().min(3, 'Назва має містити щонайменше 3 символи').max(120, 'Назва не довша за 120 символів'),
  carId: objectId,
  ownerId: objectId.optional(),
  startDate: date,
  endDate: date,
  totalPrice: z.number({ error: 'Очікується вартість числом' }).min(0, 'Вартість не може бути від’ємною'),
  status: status.optional(),
  extras: z.array(text().trim().min(2, 'Послуга має містити щонайменше 2 символи'), { error: 'Очікується масив послуг' }).max(10, 'Не більше 10 послуг').optional(),
  notes: text().trim().max(500, 'Примітка не довша за 500 символів').nullable().optional(),
}, { error: "Тіло запиту має бути JSON-об'єктом" });

const dateError = { path: ['endDate'], error: dateOrderMessage };
export const rentalBody = body.refine(({ startDate, endDate }) => datesAreOrdered(startDate, endDate), dateError);
export const rentalPatchBody = partialBody(body).refine(({ startDate, endDate }) => (
  startDate === undefined || endDate === undefined || datesAreOrdered(startDate, endDate)
), dateError);

export const rentalQuery = z.object({
  ...pagination,
  sort: sortParam(['createdAt', 'title', 'startDate', 'endDate', 'status', 'totalPrice'], '-createdAt'),
  status: status.optional(),
  carId: objectId.optional(),
  ownerId: objectId.optional(),
  search: text().trim().min(1, 'Пошуковий рядок порожній').max(100, 'Пошуковий рядок задовгий').optional(),
});

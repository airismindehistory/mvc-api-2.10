import { z } from 'zod';
import { pagination, partialBody, sortParam, text } from './common.js';

export const carBody = z.object({
  plate: text().trim().toUpperCase().min(6, 'Номер має містити щонайменше 6 символів').max(20, 'Номер задовгий'),
  brand: text().trim().min(2, 'Марка має містити щонайменше 2 символи').max(60, 'Марка задовга'),
  model: text().trim().min(1, 'Вкажіть модель').max(60, 'Назва моделі задовга'),
  year: z.number({ error: 'Очікується рік числом' }).int('Рік має бути цілим').min(1980, 'Рік має бути від 1980').max(2100, 'Рік має бути до 2100'),
  dailyRate: z.number({ error: 'Очікується вартість числом' }).min(1, 'Вартість має бути не меншою за 1'),
  available: z.boolean({ error: 'Очікується true або false' }).optional(),
}, { error: "Тіло запиту має бути JSON-об'єктом" });

export const carPatchBody = partialBody(carBody);
export const carQuery = z.object({
  ...pagination,
  sort: sortParam(['brand', 'model', 'year', 'dailyRate', 'createdAt'], 'brand'),
});

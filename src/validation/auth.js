import { z } from 'zod';
import { text } from './common.js';

const email = text().trim().toLowerCase().pipe(z.email({ error: 'Некоректний email' }));
const password = text().min(1, 'Вкажіть пароль')
  .refine((value) => Buffer.byteLength(value, 'utf8') <= 72, 'Пароль не може перевищувати 72 байти');
const strongPassword = password
  .min(8, 'Пароль має містити щонайменше 8 символів')
  .regex(/\p{L}/u, 'Пароль має містити літеру')
  .regex(/\d/, 'Пароль має містити цифру');
const name = text().trim().min(2, 'Ім’я має містити щонайменше 2 символи').max(80, 'Ім’я задовге');

export const registerBody = z.object({ name, email, password: strongPassword });
export const loginBody = z.object({ email, password });

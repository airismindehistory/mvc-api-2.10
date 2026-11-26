import { AppError } from './AppError.js';

export function asString(value, field) {
  if (value === undefined) return undefined;
  if (typeof value !== 'string') {
    throw AppError.badRequest(`Параметр "${field}" має бути рядком`);
  }
  return value.trim() || undefined;
}

function positiveInteger(query, field, fallback) {
  const raw = query[field];
  if (raw === undefined) return fallback;
  const number = Number(typeof raw === 'string' && /^[0-9]+$/.test(raw) ? raw : NaN);
  if (!Number.isSafeInteger(number) || number < 1) {
    throw AppError.badRequest(`Параметр "${field}" має бути додатним цілим числом`);
  }
  return number;
}

export function parsePagination(query) {
  const page = positiveInteger(query, 'page', 1);
  const limit = positiveInteger(query, 'limit', 10);
  if (limit > 50) throw AppError.badRequest('Параметр "limit" не може перевищувати 50');
  if (!Number.isSafeInteger((page - 1) * limit)) {
    throw AppError.badRequest('Параметр "page" завеликий');
  }
  return { page, limit };
}

export function parseSort(value, allowedFields, fallback) {
  const sort = asString(value, 'sort') ?? fallback;
  const descending = sort.startsWith('-');
  const field = descending ? sort.slice(1) : sort;
  if (!allowedFields.includes(field)) {
    throw AppError.badRequest(`Недозволене поле сортування "${field}"`);
  }
  return { field, dir: descending ? -1 : 1 };
}

export function buildMeta(total, page, limit) {
  return { total, page, limit, totalPages: Math.ceil(total / limit) };
}

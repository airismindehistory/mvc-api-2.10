import { AppError } from './AppError.js';
import { pick } from './pick.js';

export function pickUpdate(body, fields) {
  const changes = pick(body ?? {}, fields);
  if (Object.keys(changes).length === 0) {
    throw AppError.badRequest('Передайте хоча б одне дозволене поле');
  }
  return changes;
}

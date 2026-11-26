import { AppError } from '../utils/AppError.js';
import { isObjectId } from '../utils/objectId.js';

export function validateObjectId(req, res, next) {
  if (!isObjectId(req.params.id)) {
    return next(AppError.badRequest('Некоректний формат ідентифікатора'));
  }
  next();
}

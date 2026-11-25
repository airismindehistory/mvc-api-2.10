import { AppError } from '../utils/AppError.js';

export function notFound(req, res, next) {
  next(new AppError(404, `Маршрут ${req.method} ${req.originalUrl} не існує`));
}

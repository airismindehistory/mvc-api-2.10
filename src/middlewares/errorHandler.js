import { errorFields, logger } from '../utils/logger.js';
import { AppError } from '../utils/AppError.js';

const internalErrorMessage = 'Внутрішня помилка сервера';

function normalize(err) {
  if (err instanceof AppError) return err;

  if (err.type === 'entity.parse.failed') {
    return AppError.badRequest('Некоректний JSON у тілі запиту');
  }
  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map(({ path, message }) => ({
      field: path,
      message,
    }));
    return AppError.badRequest('Помилка валідації даних', details);
  }
  if (err.name === 'CastError') {
    return AppError.badRequest(`Некоректне значення поля ${err.path}`);
  }
  if (err.code === 11000) {
    return new AppError(409, 'Запис із такими даними вже існує');
  }

  const statusCode = err.statusCode ?? err.status;
  if (Number.isInteger(statusCode) && statusCode >= 400 && statusCode < 500 && err.expose === true) {
    return new AppError(statusCode, err.message);
  }

  return new AppError(500, internalErrorMessage);
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  const { statusCode, message, details } = normalize(err);
  if (statusCode >= 500) {
    logger.error('Помилка сервера', errorFields(err));
    return res.status(statusCode).json({ error: { message: internalErrorMessage } });
  }

  const error = details === undefined ? { message } : { message, details };
  res.status(statusCode).json({ error });
}

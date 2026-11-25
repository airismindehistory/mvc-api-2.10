export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  const statusCode = err.statusCode ?? err.status ?? 500;
  const message = statusCode >= 500 ? 'Внутрішня помилка сервера' : err.message;
  if (statusCode >= 500) console.error(err);

  res.status(statusCode).json({ error: { message } });
}

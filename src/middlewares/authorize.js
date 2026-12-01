import { AppError } from '../utils/AppError.js';

export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(new AppError(401, 'Потрібна автентифікація'));
    if (!roles.includes(req.user.role)) {
      return next(new AppError(403, 'Недостатньо прав для цієї дії'));
    }
    next();
  };
}

import { AppError } from '../utils/AppError.js';

export function validate(schemas) {
  return (req, res, next) => {
    const validated = {};
    const details = [];
    for (const [part, schema] of Object.entries(schemas)) {
      const input = req[part] === undefined ? {} : req[part];
      const result = schema.safeParse(input);
      if (result.success) {
        validated[part] = result.data;
      } else {
        for (const issue of result.error.issues) {
          details.push({ field: issue.path.join('.') || part, message: issue.message });
        }
      }
    }
    if (details.length) {
      return next(AppError.badRequest('Помилка валідації даних', details));
    }
    req.validated = validated;
    next();
  };
}

import { performance } from 'node:perf_hooks';
import { logger } from '../utils/logger.js';

export function requestLogger(req, res, next) {
  const started = performance.now();
  const health = req.path === '/health';
  res.once('finish', () => {
    const route = res.locals.requestRoute ?? req.route?.path ?? '(unmatched)';
    logger[health ? 'debug' : 'info']('HTTP', {
      method: req.method,
      path: health ? '/health' : route,
      status: res.statusCode,
      durationMs: Math.round(performance.now() - started),
    });
  });
  next();
}

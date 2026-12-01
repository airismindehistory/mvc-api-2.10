import { env } from './env.js';

export const config = {
  port: env.PORT,
  production: env.NODE_ENV === 'production',
  corsOrigins: env.CORS_ORIGIN,
};

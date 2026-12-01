import mongoose from 'mongoose';
import app from './app.js';
import { Client } from './models/Client.js';
import { Car } from './models/Car.js';
import { config } from './config/index.js';
import { connectDatabase } from './config/db.js';
import { errorFields, logger } from './utils/logger.js';

let server;
let stopping = false;

async function shutdown(reason, code = 0) {
  if (stopping) return;
  stopping = true;
  logger.info('Зупиняємо сервер', { reason });
  const timeout = setTimeout(() => {
    logger.error('Перевищено час зупинки');
    process.exit(1);
  }, 10000);
  timeout.unref();

  try {
    if (server?.listening) {
      await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
    }
    await mongoose.disconnect();
    logger.info('Сервер зупинено');
    process.exitCode = code;
  } catch (error) {
    logger.error('Помилка під час зупинки', errorFields(error));
    process.exitCode = 1;
  } finally {
    clearTimeout(timeout);
  }
}

for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, () => void shutdown(signal));
for (const event of ['unhandledRejection', 'uncaughtException']) {
  process.on(event, error => {
    logger.error(event, errorFields(error));
    void shutdown(event, 1);
  });
}

try {
  await connectDatabase();
  if (!stopping) {
    logger.info('MongoDB підключено');
    await Promise.all([Client.init(), Car.init()]);
  }
  if (!stopping) {
    server = app.listen(config.port, '0.0.0.0', () => {
      logger.info('Сервер запущено', { port: config.port });
    });
    server.on('error', error => {
      logger.error('Помилка HTTP-сервера', errorFields(error));
      void shutdown('HTTP', 1);
    });
  }
} catch (error) {
  logger.error('Помилка запуску', errorFields(error));
  await shutdown('startup', 1);
}

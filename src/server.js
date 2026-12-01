import app from './app.js';
import { Client } from './models/Client.js';
import { Car } from './models/Car.js';
import { checkTokenConfig } from './utils/token.js';
import { config } from './config/index.js';
import { connectDatabase } from './config/db.js';

try {
  checkTokenConfig();
  await connectDatabase();
  await Promise.all([Client.init(), Car.init()]);
  app.listen(config.port, () => {
    console.log(`Сервер запущено: http://localhost:${config.port}`);
  });
} catch (error) {
  console.error('Не вдалося підключитися до MongoDB:', error.name);
  process.exitCode = 1;
}

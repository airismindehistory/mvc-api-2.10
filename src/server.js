import app from './app.js';
import { config } from './config/index.js';
import { connectDatabase } from './config/db.js';

try {
  await connectDatabase();
  app.listen(config.port, () => {
    console.log(`Сервер запущено: http://localhost:${config.port}`);
  });
} catch (error) {
  console.error('Не вдалося підключитися до MongoDB:', error.name);
  process.exitCode = 1;
}

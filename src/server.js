import app from './app.js';
import { config } from './config/index.js';

app.listen(config.port, () => {
  console.log(`Сервер запущено: http://localhost:${config.port}`);
});

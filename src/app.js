import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { config } from './config/index.js';
import routes from './routes/index.js';
import healthRoutes from './routes/healthRoutes.js';
import docsRoutes from './docs/docsRoutes.js';
import { requestLogger } from './middlewares/requestLogger.js';
import { notFound } from './middlewares/notFound.js';
import { errorHandler } from './middlewares/errorHandler.js';

const app = express();
const publicDirectory = fileURLToPath(new URL('../public/', import.meta.url));
if (config.production) app.set('trust proxy', 1);

app.use(docsRoutes);
app.use(helmet());
app.use(cors(config.corsOrigins.length
  ? { origin: config.corsOrigins.includes('*') ? '*' : config.corsOrigins }
  : { origin: !config.production ? '*' : false }));
app.use(requestLogger);
app.use(express.json({ limit: '100kb' }));
app.use(healthRoutes);
app.use('/api', routes);
app.use(express.static(publicDirectory));
app.use(notFound);
app.use(errorHandler);

export default app;

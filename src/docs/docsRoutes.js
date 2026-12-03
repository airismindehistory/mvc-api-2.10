import { readFileSync } from 'node:fs';
import { Router } from 'express';
import swaggerUi from 'swagger-ui-express';
import { parse } from 'yaml';

const specificationPath = new URL('../../docs/openapi.yaml', import.meta.url);
const specification = parse(readFileSync(specificationPath, 'utf8'));

const router = Router();

router.get('/openapi.json', (_req, res) => res.json(specification));
router.use('/docs', swaggerUi.serve, swaggerUi.setup(specification, {
  swaggerOptions: { validatorUrl: null },
}));

export default router;

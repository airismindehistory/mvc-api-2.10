import { Router } from 'express';
import { login, me, register } from '../controllers/authController.js';
import { authenticate } from '../middlewares/authenticate.js';
import { validate } from '../middlewares/validate.js';
import { loginBody, registerBody } from '../validation/auth.js';

const router = Router();
router.post('/register', validate({ body: registerBody }), register);
router.post('/login', validate({ body: loginBody }), login);
router.get('/me', authenticate, me);

export default router;

import { Router } from 'express';
import authRoutes from './authRoutes.js';
import carRoutes from './carRoutes.js';
import rentalRoutes from './rentalRoutes.js';
import { authenticate } from '../middlewares/authenticate.js';
import { authorize } from '../middlewares/authorize.js';
import { validate } from '../middlewares/validate.js';
import { idParams } from '../validation/common.js';
import { listClients, getClient } from '../controllers/authController.js';

const router = Router();
router.use('/auth', authRoutes);
router.use(authenticate);
router.use('/cars', carRoutes);
router.use('/rentals', rentalRoutes);
router.get('/clients', authorize('admin'), listClients);
router.get('/clients/:id', validate({ params: idParams }), getClient);

export default router;

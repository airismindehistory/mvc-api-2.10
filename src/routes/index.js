import { Router } from 'express';
import carRoutes from './carRoutes.js';
import rentalRoutes from './rentalRoutes.js';

const router = Router();
router.use('/cars', carRoutes);
router.use('/rentals', rentalRoutes);

export default router;

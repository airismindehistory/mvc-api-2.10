import { Router } from 'express';
import { getRentals, getRentalById, getRentalStats } from '../controllers/rentalController.js';

const router = Router();
router.get('/', getRentals);
router.get('/stats', getRentalStats);
router.get('/:id', getRentalById);

export default router;

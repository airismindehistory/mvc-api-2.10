import { Router } from 'express';
import { getRentals, getRentalById } from '../controllers/rentalController.js';

const router = Router();
router.get('/', getRentals);
router.get('/:id', getRentalById);

export default router;

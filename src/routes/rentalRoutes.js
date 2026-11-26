import { Router } from 'express';
import { createRental, getRentals, getRentalById, getRentalStats } from '../controllers/rentalController.js';
import { validateObjectId } from '../middlewares/validateObjectId.js';

const router = Router();
router.get('/', getRentals);
router.post('/', createRental);
router.get('/stats', getRentalStats);
router.get('/:id', validateObjectId, getRentalById);

export default router;

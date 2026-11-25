import { Router } from 'express';
import { getCars, getCarById, getCarRentals } from '../controllers/carController.js';

const router = Router();
router.get('/', getCars);
router.get('/:id', getCarById);
router.get('/:id/rentals', getCarRentals);

export default router;

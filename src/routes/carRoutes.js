import { Router } from 'express';
import { createCar, getCars, getCarById, getCarRentals } from '../controllers/carController.js';
import { validateObjectId } from '../middlewares/validateObjectId.js';

const router = Router();
router.get('/', getCars);
router.post('/', createCar);
router.get('/:id/rentals', validateObjectId, getCarRentals);
router.get('/:id', validateObjectId, getCarById);

export default router;

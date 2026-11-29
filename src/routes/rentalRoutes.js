import { Router } from 'express';
import { replaceRental, patchRental, deleteRental, createRental, getRentals, getRentalById, getRentalStats } from '../controllers/rentalController.js';
import { validateObjectId } from '../middlewares/validateObjectId.js';

const router = Router();
router.get('/', getRentals);
router.post('/', createRental);
router.get('/stats', getRentalStats);
router.get('/:id', validateObjectId, getRentalById);
router.put('/:id', validateObjectId, replaceRental);
router.patch('/:id', validateObjectId, patchRental);
router.delete('/:id', validateObjectId, deleteRental);

export default router;

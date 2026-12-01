import { Router } from 'express';
import { authorize } from '../middlewares/authorize.js';
import { replaceRental, patchRental, deleteRental, createRental, getRentals, getRentalById, getRentalStats } from '../controllers/rentalController.js';
import { validate } from '../middlewares/validate.js';
import { idParams } from '../validation/common.js';
import { rentalBody, rentalPatchBody, rentalQuery } from '../validation/rental.js';

const router = Router();
router.get('/', validate({ query: rentalQuery }), getRentals);
router.post('/', validate({ body: rentalBody }), createRental);
router.get('/stats', authorize('admin'), getRentalStats);
router.get('/:id', validate({ params: idParams }), getRentalById);
router.put('/:id', validate({ params: idParams, body: rentalBody }), replaceRental);
router.patch('/:id', validate({ params: idParams, body: rentalPatchBody }), patchRental);
router.delete('/:id', validate({ params: idParams }), deleteRental);

export default router;

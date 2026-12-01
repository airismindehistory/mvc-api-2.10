import { Router } from 'express';
import { authorize } from '../middlewares/authorize.js';
import { patchCar, deleteCar, createCar, getCars, getCarById, getCarRentals } from '../controllers/carController.js';
import { validate } from '../middlewares/validate.js';
import { idParams } from '../validation/common.js';
import { carBody, carPatchBody, carQuery } from '../validation/car.js';
import { rentalQuery } from '../validation/rental.js';

const router = Router();
router.get('/', validate({ query: carQuery }), getCars);
router.post('/', validate({ body: carBody }), createCar);
router.get('/:id/rentals', validate({ params: idParams, query: rentalQuery.omit({ carId: true }) }), getCarRentals);
router.get('/:id', validate({ params: idParams }), getCarById);
router.patch('/:id', validate({ params: idParams, body: carPatchBody }), patchCar);
router.delete('/:id', authorize('admin'), validate({ params: idParams }), deleteCar);

export default router;

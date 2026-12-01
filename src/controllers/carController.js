import { carService } from '../services/carService.js';
import { rentalService } from '../services/rentalService.js';

export async function getCars(req, res) {
  const { items, meta } = await carService.getAll(req.validated.query);
  res.json({ data: items, meta });
}

export async function getCarById(req, res) {
  res.json({ data: await carService.getById(req.validated.params.id) });
}

export async function getCarRentals(req, res) {
  const car = await carService.getById(req.validated.params.id);
  const { items, meta } = await rentalService.getAll(req.user, req.validated.query, car.id);
  res.json({ data: items, meta });
}

export async function createCar(req, res) {
  const car = await carService.create(req.validated.body);
  res.location(`/api/cars/${car.id}`).status(201).json({ data: car });
}

export async function patchCar(req, res) {
  const data = await carService.patch(req.validated.params.id, req.validated.body);
  res.status(200).json({ data });
}

export async function deleteCar(req, res) {
  await carService.remove(req.validated.params.id);
  res.status(204).end();
}

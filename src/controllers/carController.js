import { carService } from '../services/carService.js';

export async function getCars(req, res) {
  res.json({ data: await carService.getAll() });
}

export async function getCarById(req, res) {
  res.json({ data: await carService.getById(req.params.id) });
}

export async function getCarRentals(req, res) {
  res.json({ data: await carService.getRentals(req.params.id) });
}

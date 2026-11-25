import { rentalService } from '../services/rentalService.js';

export async function getRentals(req, res) {
  res.json({ data: await rentalService.getAll() });
}

export async function getRentalById(req, res) {
  res.json({ data: await rentalService.getById(req.params.id) });
}

export async function getRentalStats(req, res) {
  res.json({ data: await rentalService.getStats() });
}

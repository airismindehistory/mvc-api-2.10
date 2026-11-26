import { rentalService } from '../services/rentalService.js';

export async function getRentals(req, res) {
  const { items, meta } = await rentalService.getAll(req.query);
  res.json({ data: items, meta });
}

export async function getRentalById(req, res) {
  res.json({ data: await rentalService.getById(req.params.id) });
}

export async function getRentalStats(req, res) {
  res.json({ data: await rentalService.getStats() });
}

export async function createRental(req, res) {
  const rental = await rentalService.create(req.body ?? {});
  res.location(`/api/rentals/${rental.id}`).status(201).json({ data: rental });
}

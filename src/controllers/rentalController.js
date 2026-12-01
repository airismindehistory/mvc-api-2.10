import { rentalService } from '../services/rentalService.js';

export async function getRentals(req, res) {
  const { items, meta } = await rentalService.getAll(req.user, req.validated.query);
  res.json({ data: items, meta });
}

export async function getRentalById(req, res) {
  res.json({ data: await rentalService.getById(req.user, req.validated.params.id) });
}

export async function getRentalStats(req, res) {
  res.json({ data: await rentalService.getStats() });
}

export async function createRental(req, res) {
  const rental = await rentalService.create(req.user, req.validated.body);
  res.location(`/api/rentals/${rental.id}`).status(201).json({ data: rental });
}

export async function replaceRental(req, res) {
  const data = await rentalService.replace(req.user, req.validated.params.id, req.validated.body);
  res.status(200).json({ data });
}

export async function patchRental(req, res) {
  const data = await rentalService.patch(req.user, req.validated.params.id, req.validated.body);
  res.status(200).json({ data });
}

export async function deleteRental(req, res) {
  await rentalService.remove(req.user, req.validated.params.id);
  res.status(204).end();
}

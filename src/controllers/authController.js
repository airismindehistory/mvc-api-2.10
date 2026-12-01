import { authService } from '../services/authService.js';

export async function register(req, res) {
  res.status(201).json({ data: await authService.register(req.validated.body) });
}

export async function login(req, res) {
  res.json({ data: await authService.login(req.validated.body) });
}

export async function me(req, res) {
  res.json({ data: await authService.profile(req.user) });
}

export async function listClients(req, res) {
  res.json({ data: await authService.listClients() });
}

export async function getClient(req, res) {
  res.json({ data: await authService.profile(req.user, req.validated.params.id) });
}

export async function deleteClient(req, res) {
  await authService.removeClient(req.user, req.validated.params.id);
  res.status(204).end();
}

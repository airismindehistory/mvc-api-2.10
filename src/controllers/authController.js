import { authService } from '../services/authService.js';
import { clientRepository } from '../repositories/clientRepository.js';
import { AppError } from '../utils/AppError.js';

export async function register(req, res) {
  res.status(201).json({ data: await authService.register(req.validated.body) });
}

export async function login(req, res) {
  res.json({ data: await authService.login(req.validated.body) });
}

export async function me(req, res) {
  const user = await clientRepository.findById(req.user.id);
  if (!user) throw new AppError(401, 'Користувача більше не існує');
  res.json({ data: user });
}

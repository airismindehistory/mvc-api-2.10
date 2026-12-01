import { isSelfOrAdmin } from '../utils/access.js';
import { clientRepository } from '../repositories/clientRepository.js';
import { rentalRepository } from '../repositories/rentalRepository.js';
import { AppError } from '../utils/AppError.js';
import { dummyHash, hashPassword, verifyPassword } from '../utils/password.js';
import { signToken } from '../utils/token.js';

export const authService = {
  async profile(actor, id = actor.id) {
    if (!isSelfOrAdmin(actor, id)) throw new AppError(403, 'Недостатньо прав для цієї дії');
    const user = await clientRepository.findById(id);
    if (!user) throw AppError.notFound('Клієнта не знайдено');
    return user;
  },
  listClients: () => clientRepository.readAll(),
  async removeClient(actor, id) {
    if (actor.id === id) throw new AppError(409, "Не можна видалити власний обліковий запис");
    if (await rentalRepository.countByOwnerId(id)) throw new AppError(409, "Клієнт має пов’язані оренди");
    if (!await clientRepository.remove(id)) throw AppError.notFound("Клієнта не знайдено");
  },
  async register({ name, email, password }) {
    const user = await clientRepository.create({ name, email, passwordHash: await hashPassword(password) });
    return { user, token: signToken(user) };
  },
  async login({ email, password }) {
    const client = await clientRepository.findByEmailWithHash(email);
    const matches = await verifyPassword(password, client?.passwordHash ?? dummyHash);
    if (!client || !matches) throw new AppError(401, 'Невірний email або пароль');
    const user = client.toJSON();
    return { user, token: signToken(user) };
  },
};

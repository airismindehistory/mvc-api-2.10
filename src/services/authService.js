import { clientRepository } from '../repositories/clientRepository.js';
import { AppError } from '../utils/AppError.js';
import { dummyHash, hashPassword, verifyPassword } from '../utils/password.js';
import { signToken } from '../utils/token.js';

export const authService = {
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

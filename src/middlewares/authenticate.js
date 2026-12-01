import { isObjectIdOrHexString } from 'mongoose';
import { clientRepository } from '../repositories/clientRepository.js';
import { AppError } from '../utils/AppError.js';
import { verifyToken } from '../utils/token.js';

export async function authenticate(req, res, next) {
  const match = /^Bearer\s+(\S+)$/i.exec(req.get('Authorization') ?? '');
  if (!match) throw new AppError(401, 'Потрібен заголовок Authorization: Bearer <токен>');

  let payload;
  try {
    payload = verifyToken(match[1]);
  } catch (error) {
    const message = error.name === 'TokenExpiredError' ? 'Термін дії токена минув' : 'Недійсний токен';
    throw new AppError(401, message);
  }

  if (typeof payload?.sub !== 'string' || !isObjectIdOrHexString(payload.sub)) {
    throw new AppError(401, 'Недійсний токен');
  }
  const user = await clientRepository.findById(payload.sub);
  if (!user) throw new AppError(401, 'Користувача більше не існує');
  req.user = { id: user.id, role: user.role };
  next();
}

import jwt from 'jsonwebtoken';

export function checkTokenConfig() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) throw new Error('JWT_SECRET має містити щонайменше 32 символи');
  return secret;
}

export function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, checkTokenConfig(), {
    algorithm: 'HS256',
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
  });
}

export function verifyToken(token) {
  return jwt.verify(token, checkTokenConfig(), { algorithms: ['HS256'] });
}

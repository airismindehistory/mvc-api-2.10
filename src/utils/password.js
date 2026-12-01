import bcrypt from 'bcryptjs';

const cost = 10;
export const hashPassword = (password) => bcrypt.hash(password, cost);
export const verifyPassword = (password, hash) => bcrypt.compare(password, hash);
export const dummyHash = bcrypt.hashSync('unavailable account', cost);

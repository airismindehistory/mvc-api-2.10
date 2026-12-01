import { Client } from '../models/Client.js';
import { createMongoRepository } from './mongoRepository.js';

export const clientRepository = {
  ...createMongoRepository(Client),
  findByEmailWithHash(email) {
    return Client.findOne({ email }).select('+passwordHash');
  },
};

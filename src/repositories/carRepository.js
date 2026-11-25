import { Car } from '../models/Car.js';
import { createMongoRepository } from './mongoRepository.js';

export const carRepository = createMongoRepository(Car);

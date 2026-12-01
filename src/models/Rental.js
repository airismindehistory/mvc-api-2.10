import { Schema, model } from 'mongoose';
import { rentalStatuses } from '../constants/rental.js';
import { schemaOptions } from './options.js';

const rentalSchema = new Schema({
  title: { type: String, required: true, trim: true, minlength: 3 },
  ownerId: { type: Schema.Types.ObjectId, ref: 'Client', required: true, index: true },
  carId: { type: Schema.Types.ObjectId, ref: 'Car', required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  status: { type: String, enum: rentalStatuses, default: 'reserved' },
  extras: [{ type: String, trim: true, minlength: 2 }],
  notes: { type: String, trim: true, default: null },
  totalPrice: { type: Number, required: true, min: 0 },
}, schemaOptions);

export const rentalIndex = { carId: 1, status: 1 };
rentalSchema.index(rentalIndex);

export const Rental = model('Rental', rentalSchema);

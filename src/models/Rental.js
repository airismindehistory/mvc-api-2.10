import { Schema, model } from 'mongoose';
import { schemaOptions } from './options.js';

const rentalSchema = new Schema({
  carId: { type: Schema.Types.ObjectId, ref: 'Car', required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  status: { type: String, enum: ['reserved', 'active', 'completed', 'cancelled'], default: 'reserved' },
  extras: [{ type: String, trim: true, minlength: 2 }],
  totalPrice: { type: Number, required: true, min: 0 },
}, schemaOptions);

export const rentalIndex = { carId: 1, status: 1 };
rentalSchema.index(rentalIndex);

export const Rental = model('Rental', rentalSchema);

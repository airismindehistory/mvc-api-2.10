import { Schema, model } from 'mongoose';
import { schemaOptions } from './options.js';

const carSchema = new Schema({
  plate: { type: String, required: true, trim: true, uppercase: true, minlength: 6, unique: true },
  brand: { type: String, required: true, trim: true, minlength: 2 },
  model: { type: String, required: true, trim: true, minlength: 1 },
  year: { type: Number, required: true, min: 1980, max: 2100 },
  dailyRate: { type: Number, required: true, min: 1 },
  available: { type: Boolean, default: true },
}, schemaOptions);

carSchema.virtual('displayName').get(function () {
  return `${this.brand} ${this.model}`;
});

export const Car = model('Car', carSchema);

import { Schema, model } from 'mongoose';
import { schemaOptions } from './options.js';

const schema = new Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  email: { type: String, required: true, trim: true, lowercase: true, unique: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
}, {
  ...schemaOptions,
  toJSON: {
    ...schemaOptions.toJSON,
    transform(doc, result) {
      delete result.passwordHash;
      return schemaOptions.toJSON.transform(doc, result);
    },
  },
});
export const Client = model('Client', schema);

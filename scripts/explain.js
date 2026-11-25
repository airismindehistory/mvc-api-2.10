import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import { connectDatabase } from '../src/config/db.js';
import { Rental, rentalIndex } from '../src/models/Rental.js';

function show(label, result) {
  const winningPlan = result.queryPlanner.winningPlan;
  const stages = JSON.stringify(winningPlan).match(/COLLSCAN|IXSCAN/g) ?? [];
  const { totalDocsExamined, nReturned } = result.executionStats;
  console.log(label, { plan: [...new Set(stages)].join(', ') || winningPlan.stage, totalDocsExamined, nReturned });
}

try {
  await connectDatabase();
  const rentals = await Rental.find().sort({ _id: 1 }).lean();
  if (rentals.length === 0) throw new Error('Спочатку виконайте npm.cmd run seed');

  const name = 'rental_explain_' + randomUUID().replaceAll('-', '');
  const sample = await mongoose.connection.db.createCollection(name);
  try {
    await sample.insertMany(rentals);
    const { carId, status } = rentals[0];
    const filter = { carId, status };
    show('До індексу:', await sample.find(filter).explain('executionStats'));
    await sample.createIndex(rentalIndex);
    show('Після індексу:', await sample.find(filter).explain('executionStats'));
  } finally {
    await sample.drop();
  }
} finally {
  await mongoose.disconnect();
}

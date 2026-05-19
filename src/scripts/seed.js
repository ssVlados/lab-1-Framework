import mongoose from 'mongoose';
import { Student } from '../../db/models/student.model.js';
import 'dotenv/config';

const students = [
  {
    name: 'Ivan',
    grades: [5, 4, 5],
    course: 2,
    email: 'ivan@example.com',
    image: null,
  },
  {
    name: 'Olena',
    grades: [4, 4, 3],
    course: 1,
    email: 'olena@example.com',
    image: null,
  },
];

const seed = async (force = false) => {
  // eslint-disable-next-line no-restricted-syntax
  await mongoose.connect(process.env.MONGO_URL, {
    // eslint-disable-next-line no-restricted-syntax
    dbName: process.env.MONGO_DB_NAME,
  });

  const count = await Student.countDocuments();

  if (!force && count > 0) {
    console.log(
      `DB not empty (${count} records). Skipping seed. Use seed:force to override.`,
    );
    await mongoose.connection.close();
    return;
  }

  await Student.deleteMany({});
  await Student.insertMany(students);
  console.log(`Seeded ${students.length} students.`);
  await mongoose.connection.close();
};

const force = process.argv.includes('--force');
seed(force);

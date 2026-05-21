import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import { students } from '../../db/schema.js';
import 'dotenv/config';

const seedData = [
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
  const { MYSQL_HOST, MYSQL_PORT, MYSQL_USER, MYSQL_PASSWORD, MYSQL_DB } =
    process.env; // eslint-disable-line no-restricted-syntax

  const pool = mysql.createPool({
    host: MYSQL_HOST,
    port: Number(MYSQL_PORT),
    user: MYSQL_USER,
    password: MYSQL_PASSWORD,
    database: MYSQL_DB,
  });

  const db = drizzle(pool);

  const existing = await db.select().from(students);

  if (!force && existing.length > 0) {
    console.log(
      `DB not empty (${existing.length} records). Skipping seed. Use seed:force to override.`,
    );
    await pool.end();
    return;
  }

  await db.delete(students);
  await db.insert(students).values(seedData);
  console.log(`Seeded ${seedData.length} students.`);
  await pool.end();
};

const force = process.argv.includes('--force');
seed(force);

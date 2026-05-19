import mysql from 'mysql2/promise';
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
  const db = await mysql.createConnection({
    // eslint-disable-next-line no-restricted-syntax
    host: process.env.MYSQL_HOST,
    // eslint-disable-next-line no-restricted-syntax
    port: process.env.MYSQL_PORT,
    // eslint-disable-next-line no-restricted-syntax
    user: process.env.MYSQL_USER,
    // eslint-disable-next-line no-restricted-syntax
    password: process.env.MYSQL_PASSWORD,
    // eslint-disable-next-line no-restricted-syntax
    database: process.env.MYSQL_DB,
  });

  const [rows] = await db.query('SELECT COUNT(*) as count FROM students');
  const count = rows[0].count;

  if (!force && count > 0) {
    console.log(
      `DB not empty (${count} records). Skipping seed. Use seed:force to override.`,
    );
    await db.end();
    return;
  }

  await db.query('DELETE FROM students');
  for (const student of students) {
    await db.query(
      'INSERT INTO students (name, grades, course, email, image) VALUES (?, ?, ?, ?, ?)',
      [
        student.name,
        JSON.stringify(student.grades),
        student.course,
        student.email,
        student.image,
      ],
    );
  }

  console.log(`Seeded ${students.length} students.`);
  await db.end();
};

const force = process.argv.includes('--force');
seed(force);

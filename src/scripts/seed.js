// Скрипт для переносу початкових даних з масиву у файли
// Запускається через npm run seed
// Початковий масив студентів видалено з репозиторію і перенесено сюди
import fs from 'fs/promises';
import path from 'path';
import { writeAtomic } from '#utils/fileStorage';

const DATA_DIR = path.join(process.cwd(), 'data', 'items');

const students = [
  {
    id: 1,
    name: 'Ivan',
    grades: [5, 4, 5],
    course: 2,
    email: 'ivan@example.com',
    image: null,
  },
  {
    id: 2,
    name: 'Olena',
    grades: [4, 4, 3],
    course: 1,
    email: 'olena@example.com',
    image: null,
  },
];

const seed = async () => {
  await fs.mkdir(DATA_DIR, { recursive: true });
  for (const student of students) {
    const filePath = path.join(DATA_DIR, `${student.id}.json`);
    await writeAtomic(filePath, student);
    console.log(`Created: data/items/${student.id}.json`);
  }
  console.log('Seed completed!');
};

seed();

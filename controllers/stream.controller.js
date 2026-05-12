// Потоковий ендпоінт - відправляє записи по одному у форматі NDJSON
// Кожен запис відправляється одразу після читання файлу
// без завантаження всіх даних в пам'ять
import fs from 'fs/promises';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data', 'items');

export const streamStudents = async (request, reply) => {
  const files = await fs.readdir(DATA_DIR);
  const jsonFiles = files.filter((f) => f.endsWith('.json'));

  // Встановлюємо Content-Type для NDJSON
  reply.type('application/x-ndjson');

  // Відправляємо кожен запис окремо через reply.raw (Writable stream)
  for (const file of jsonFiles) {
    const content = await fs.readFile(path.join(DATA_DIR, file), 'utf8');
    const student = JSON.parse(content);
    // Кожен запис - окремий рядок JSON
    reply.raw.write(JSON.stringify(student) + '\n');
  }

  reply.raw.end();
};

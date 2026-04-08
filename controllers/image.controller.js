// Завантаження зображення для студента
// POST /students/:id/image
import fs from 'fs/promises';
import path from 'path';
import { createWriteStream } from 'fs';
import * as studentService from '#services/student.service';
import { MESSAGES } from '#constants/messages';

const ALLOWED_MIMETYPES = ['image/jpeg', 'image/png'];
const UPLOADS_DIR = path.join(process.cwd(), 'uploads');

export const uploadImage = async (request, reply) => {
  const student = await studentService.getById(request.params.id);
  if (!student) throw reply.notFound(MESSAGES.STUDENT_NOT_FOUND);

  const data = await request.file();
  if (!data) throw reply.badRequest('No file uploaded');

  // Перевіряємо тип файлу - лише jpeg та png
  if (!ALLOWED_MIMETYPES.includes(data.mimetype)) {
    throw reply.badRequest('Only image/jpeg and image/png are allowed');
  }

  // Створюємо папку uploads/{id}/ якщо не існує
  const uploadDir = path.join(UPLOADS_DIR, String(request.params.id));
  await fs.mkdir(uploadDir, { recursive: true });

  // Зберігаємо файл через stream
  const filePath = path.join(uploadDir, 'image.jpg');
  const writable = createWriteStream(filePath);
  await data.file.pipe(writable);

  // Зберігаємо відносний шлях в файлі студента
  const imagePath = `/${request.params.id}/image.jpg`;
  const updated = await studentService.patch(request.params.id, {
    image: imagePath,
  });

  return reply.send(updated);
};

import fs from 'fs';
import { access } from 'fs/promises';
import path from 'path';

const BACKUPS_DIR = path.join(process.cwd(), 'data', 'backups');

export const getBackup = async (request, reply) => {
  const { timestamp } = request.params;
  const filePath = path.join(BACKUPS_DIR, `${timestamp}.gz`);

  // Перевіряємо чи файл існує
  try {
    await access(filePath);
  } catch {
    throw reply.notFound('Backup not found');
  }

  // Додамо лог щоб бачити шлях
  request.log.info({ filePath }, 'Serving backup');

  const stream = fs.createReadStream(filePath);
  reply.header('Content-Type', 'application/gzip');
  reply.header('Content-Disposition', `attachment; filename="${timestamp}.gz"`);
  return reply.send(stream);
};

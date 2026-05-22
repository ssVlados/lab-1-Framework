import { makeStudentRepository } from '#repositories/student.repository';
import { REDIS_KEYS } from '#constants/redis.keys';

let repo;
let redisClient;

export const init = (db, redis) => {
  repo = makeStudentRepository(db);
  redisClient = redis;
};

export const getAll = async () => {
  // Перевіряємо кеш
  const cached = await redisClient.get(REDIS_KEYS.CACHE_ALL_STUDENTS);
  if (cached !== null) return JSON.parse(cached);

  const students = await repo.findAll();

  // Зберігаємо в кеш на 24 години
  await redisClient.set(
    REDIS_KEYS.CACHE_ALL_STUDENTS,
    JSON.stringify(students),
    'EX',
    86400,
  );
  return students;
};

export const getById = (id) => repo.findById(id);

export const create = async (data) => {
  const student = await repo.create(data);
  // Інвалідуємо кеш
  await redisClient.del(REDIS_KEYS.CACHE_ALL_STUDENTS);
  return student;
};

export const update = async (id, data) => {
  const student = await repo.update(id, data);
  await redisClient.del(REDIS_KEYS.CACHE_ALL_STUDENTS);
  return student;
};

export const patch = async (id, data) => {
  const student = await repo.patch(id, data);
  await redisClient.del(REDIS_KEYS.CACHE_ALL_STUDENTS);
  return student;
};

export const remove = async (id) => {
  const result = await repo.remove(id);
  await redisClient.del(REDIS_KEYS.CACHE_ALL_STUDENTS);
  return result;
};

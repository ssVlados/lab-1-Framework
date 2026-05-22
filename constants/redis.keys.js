export const REDIS_KEYS = {
  CACHE_ALL_STUDENTS: 'students:all',
  CACHE_STUDENT: (id) => `students:${id}`,
};

import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { buildApp } from '../../app.js';
import { students } from '../../db/schema.js';

describe('Students API Integration', () => {
  let app;

  beforeAll(async () => {
    try {
      app = await buildApp();
      await app.ready();
    } catch (err) {
      console.error('buildApp failed:', err);
      throw err;
    }
  });

  afterAll(async () => {
    if (app) await app.close();
  });

  beforeEach(async () => {
    await app.drizzle.delete(students);
    await app.redis.flushdb();
  });

  describe('GET /api/v1/students', () => {
    it('should return 200 and empty array', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/v1/students',
      });
      expect(response.statusCode).toBe(200);
      expect(response.json()).toEqual([]);
    });

    it('should return students list after insert', async () => {
      await app.drizzle.insert(students).values({
        name: 'Ivan',
        grades: [5, 4],
        course: 2,
        email: 'ivan@example.com',
        image: null,
      });

      const response = await app.inject({
        method: 'GET',
        url: '/api/v1/students',
      });
      expect(response.statusCode).toBe(200);
      expect(response.json()).toHaveLength(1);
    });
  });

  describe('GET /api/v1/students/:id', () => {
    it('should return 404 when student not found', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/v1/students/999',
      });
      expect(response.statusCode).toBe(404);
    });
  });

  describe('POST /api/v1/students', () => {
    it('should return 401 without token', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/v1/students',
        payload: { name: 'Petro', grades: [3], course: 1, email: 'petro@example.com' },
      });
      expect(response.statusCode).toBe(401);
    });
  });

  describe('DELETE /api/v1/students/:id', () => {
    it('should return 401 without token', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: '/api/v1/students/1',
      });
      expect(response.statusCode).toBe(401);
    });
  });
});
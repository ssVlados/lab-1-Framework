import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { makeStudentRepository } from '../../repositories/student.repository.js';

describe('StudentRepository', () => {
  let mockDb;
  let repo;

  beforeEach(() => {
    mockDb = {
      select: vi.fn().mockReturnThis(),
      from: vi.fn().mockReturnThis(),
      where: vi.fn().mockResolvedValue([]),
      insert: vi.fn().mockReturnThis(),
      values: vi.fn().mockResolvedValue([{ insertId: 1 }]),
      update: vi.fn().mockReturnThis(),
      set: vi.fn().mockReturnThis(),
      delete: vi.fn().mockReturnThis(),
    };
    repo = makeStudentRepository(mockDb);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('findAll', () => {
    it('should return empty array when no students', async () => {
      mockDb.from.mockResolvedValue([]);
      const result = await repo.findAll();
      expect(result).toEqual([]);
    });

    it('should return students list', async () => {
      const students = [
        { id: 1, name: 'Ivan', grades: [5, 4], course: 2, email: 'ivan@example.com', image: null },
      ];
      mockDb.from.mockResolvedValue(students);
      const result = await repo.findAll();
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('Ivan');
    });
  });

  describe('findById', () => {
    it('should return null when student not found', async () => {
      mockDb.where.mockResolvedValue([]);
      const result = await repo.findById(999);
      expect(result).toBeNull();
    });

    it('should return student when found', async () => {
      const student = { id: 1, name: 'Ivan', grades: [5, 4], course: 2, email: 'ivan@example.com', image: null };
      mockDb.where.mockResolvedValue([student]);
      const result = await repo.findById(1);
      expect(result).toEqual(student);
    });
  });

  describe('create', () => {
    it('should create and return new student', async () => {
      const data = { name: 'Petro', grades: [3, 4], course: 1, email: 'petro@example.com' };
      const result = await repo.create(data);
      expect(result.id).toBe(1);
      expect(result.name).toBe('Petro');
    });

    it('should use default null for email and image if not provided', async () => {
      const data = { name: 'Petro', grades: [3], course: 1 };
      const result = await repo.create(data);
      expect(result.email).toBeNull();
      expect(result.image).toBeNull();
    });
  });

  describe('update', () => {
    it('should return null when student not found', async () => {
      mockDb.where.mockResolvedValue([{ affectedRows: 0 }]);
      const result = await repo.update(999, { name: 'Test', grades: [], course: 1, email: null });
      expect(result).toBeNull();
    });

    it('should return updated student when found', async () => {
      mockDb.where.mockResolvedValue([{ affectedRows: 1 }]);
      const data = { name: 'Updated', grades: [5], course: 3, email: 'ivan@example.com' };
      const result = await repo.update(1, data);
      expect(result).not.toBeNull();
      expect(result.name).toBe('Updated');
    });
  });

  describe('patch', () => {
    it('should return null when student not found', async () => {
      mockDb.where.mockResolvedValueOnce([]).mockResolvedValue([{ affectedRows: 0 }]);
      const result = await repo.patch(999, { course: 3 });
      expect(result).toBeNull();
    });

    it('should return patched student when found', async () => {
      const existing = { id: 1, name: 'Ivan', grades: [5], course: 2, email: 'ivan@example.com', image: null };
      mockDb.where
        .mockResolvedValueOnce([existing])
        .mockResolvedValueOnce([{ affectedRows: 1 }]);
      const result = await repo.patch(1, { course: 3 });
      expect(result).not.toBeNull();
      expect(result.course).toBe(3);
    });
  });

  describe('remove', () => {
    it('should return null when student not found', async () => {
      mockDb.where.mockResolvedValue([{ affectedRows: 0 }]);
      const result = await repo.remove(999);
      expect(result).toBeNull();
    });

    it('should return true when student deleted', async () => {
      mockDb.where.mockResolvedValue([{ affectedRows: 1 }]);
      const result = await repo.remove(1);
      expect(result).toBe(true);
    });
  });
});
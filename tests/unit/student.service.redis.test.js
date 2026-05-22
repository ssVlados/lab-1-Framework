import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { init, getAll, create, update, patch, remove } from '../../services/student.service.js';

// Мокаємо makeStudentRepository щоб повертала наш mockRepo
const mockRepo = {
  findAll: vi.fn(),
  findById: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  patch: vi.fn(),
  remove: vi.fn(),
};

vi.mock('../../repositories/student.repository.js', () => ({
  makeStudentRepository: () => mockRepo,
}));

describe('StudentService with Redis cache', () => {
  let mockRedis;

  beforeEach(() => {
    mockRedis = {
      get: vi.fn().mockResolvedValue(null),
      set: vi.fn().mockResolvedValue('OK'),
      del: vi.fn().mockResolvedValue(1),
    };

    mockRepo.findAll.mockResolvedValue([
      { id: 1, name: 'Ivan', grades: [5, 4], course: 2, email: 'ivan@example.com', image: null },
    ]);
    mockRepo.create.mockResolvedValue({ id: 2, name: 'Petro', grades: [3], course: 1, email: 'petro@example.com', image: null });
    mockRepo.update.mockResolvedValue({ id: 1, name: 'Updated', grades: [5], course: 3, email: 'ivan@example.com', image: null });
    mockRepo.patch.mockResolvedValue({ id: 1, name: 'Ivan', grades: [5], course: 3, email: 'ivan@example.com', image: null });
    mockRepo.remove.mockResolvedValue(true);

    init({}, mockRedis);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('getAll', () => {
    it('should return data from cache when available', async () => {
      const cached = [{ id: 1, name: 'Ivan' }];
      mockRedis.get.mockResolvedValue(JSON.stringify(cached));
      const result = await getAll();
      expect(mockRedis.get).toHaveBeenCalled();
      expect(mockRepo.findAll).not.toHaveBeenCalled();
      expect(result).toEqual(cached);
    });

    it('should fetch from repo and cache when no cache', async () => {
      mockRedis.get.mockResolvedValue(null);
      const result = await getAll();
      expect(mockRepo.findAll).toHaveBeenCalled();
      expect(mockRedis.set).toHaveBeenCalled();
      expect(result).toHaveLength(1);
    });
  });

  describe('create', () => {
    it('should create student and invalidate cache', async () => {
      const data = { name: 'Petro', grades: [3], course: 1, email: 'petro@example.com' };
      await create(data);
      expect(mockRepo.create).toHaveBeenCalledWith(data);
      expect(mockRedis.del).toHaveBeenCalled();
    });
  });

  describe('update', () => {
    it('should update student and invalidate cache', async () => {
      const data = { name: 'Updated', grades: [5], course: 3, email: 'ivan@example.com' };
      await update(1, data);
      expect(mockRepo.update).toHaveBeenCalledWith(1, data);
      expect(mockRedis.del).toHaveBeenCalled();
    });

    it('should return null when student not found', async () => {
      mockRepo.update.mockResolvedValue(null);
      const result = await update(999, {});
      expect(result).toBeNull();
    });
  });

  describe('remove', () => {
    it('should remove student and invalidate cache', async () => {
      await remove(1);
      expect(mockRepo.remove).toHaveBeenCalledWith(1);
      expect(mockRedis.del).toHaveBeenCalled();
    });
  });
});
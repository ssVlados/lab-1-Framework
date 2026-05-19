import { makeStudentRepository } from '#repositories/student.repository';

let repo;

export const init = (db) => {
  repo = makeStudentRepository(db);
};

export const getAll = () => repo.findAll();
export const getById = (id) => repo.findById(id);
export const create = (data) => repo.create(data);
export const update = (id, data) => repo.update(id, data);
export const patch = (id, data) => repo.patch(id, data);
export const remove = (id) => repo.remove(id);

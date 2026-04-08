// Додано async/await - репозиторій тепер працює з файлами асинхронно
import * as studentRepository from '#repositories/student.repository';

export const getAll = () => studentRepository.findAll();
export const getById = (id) => studentRepository.findById(id);
export const create = (data) => studentRepository.create(data);
export const update = (id, data) => studentRepository.update(id, data);
export const patch = (id, data) => studentRepository.patch(id, data);
export const remove = (id) => studentRepository.remove(id);

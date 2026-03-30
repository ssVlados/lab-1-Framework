// було:
// const studentRepository = require('../repositories/student.repository');

// стало:
const studentRepository = require('#repositories/student.repository');

const getAll = () => studentRepository.findAll();
const getById = (id) => studentRepository.findById(id);
const create = (data) => studentRepository.create(data);
const update = (id, data) => studentRepository.update(id, data);
const patch = (id, data) => studentRepository.patch(id, data);

module.exports = { getAll, getById, create, update, patch };

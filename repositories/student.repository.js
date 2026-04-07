// було (CJS):
// let students = [...]
// module.exports = { findAll, findById, create, update, patch };

// стало (ESM):
let students = [
  {
    id: 1,
    name: 'Ivan',
    grades: [5, 4, 5],
    course: 2,
  },
];

const findAll = () => students;

const findById = (id) => students.find((s) => s.id === id);

const create = (student) => {
  student.id = students.length + 1;
  students.push(student);
  return student;
};

const update = (id, data) => {
  const index = students.findIndex((s) => s.id === id);
  if (index === -1) return null;
  students[index] = { id, ...data };
  return students[index];
};

const patch = (id, data) => {
  const student = students.find((s) => s.id === id);
  if (!student) return null;
  Object.assign(student, data);
  return student;
};

export { findAll, findById, create, update, patch };

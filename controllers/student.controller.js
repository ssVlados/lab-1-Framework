import * as studentService from '#services/student.service';
import { MESSAGES } from '#constants/messages';
import { getImageUrl } from '#utils/imageUrl';

// Формує повний URL для поля image
const formatStudent = (request, student) => ({
  ...student,
  image: getImageUrl(request, student.image),
});

export const getAll = async (request, reply) => {
  const students = await studentService.getAll();
  return reply.send(students.map((s) => formatStudent(request, s)));
};

export const getById = async (request, reply) => {
  const student = await studentService.getById(request.params.id);
  if (!student) throw reply.notFound(MESSAGES.STUDENT_NOT_FOUND);
  return reply.send(formatStudent(request, student));
};

export const create = async (request, reply) => {
  const student = await studentService.create(request.body);
  return reply.status(201).send(formatStudent(request, student));
};

export const update = async (request, reply) => {
  const student = await studentService.update(request.params.id, request.body);
  if (!student) throw reply.notFound(MESSAGES.STUDENT_NOT_FOUND);
  return reply.send(formatStudent(request, student));
};

export const patch = async (request, reply) => {
  const student = await studentService.patch(request.params.id, request.body);
  if (!student) throw reply.notFound(MESSAGES.STUDENT_NOT_FOUND);
  return reply.send(formatStudent(request, student));
};

export const remove = async (request, reply) => {
  const result = await studentService.remove(request.params.id);
  if (!result) throw reply.notFound(MESSAGES.STUDENT_NOT_FOUND);
  return reply.status(204).send();
};

// Додано emit подій через eventBus після CRUD операцій
// REST контролер емітить подію, WebSocket обробник слухає
import * as studentService from '#services/student.service';
import { MESSAGES } from '#constants/messages';
import { getImageUrl } from '#utils/imageUrl';
import { eventBus } from '#utils/eventBus';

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
  const formatted = formatStudent(request, student);
  // Емітимо подію після створення
  eventBus.emit('created', formatted);
  return reply.status(201).send(formatted);
};

export const update = async (request, reply) => {
  const student = await studentService.update(request.params.id, request.body);
  if (!student) throw reply.notFound(MESSAGES.STUDENT_NOT_FOUND);
  const formatted = formatStudent(request, student);
  // Емітимо подію після оновлення
  eventBus.emit('updated', formatted);
  return reply.send(formatted);
};

export const patch = async (request, reply) => {
  const student = await studentService.patch(request.params.id, request.body);
  if (!student) throw reply.notFound(MESSAGES.STUDENT_NOT_FOUND);
  const formatted = formatStudent(request, student);
  // Емітимо подію після часткового оновлення
  eventBus.emit('updated', formatted);
  return reply.send(formatted);
};

export const remove = async (request, reply) => {
  const result = await studentService.remove(request.params.id);
  if (!result) throw reply.notFound(MESSAGES.STUDENT_NOT_FOUND);
  // Емітимо подію після видалення
  eventBus.emit('deleted', request.params.id);
  return reply.status(204).send();
};

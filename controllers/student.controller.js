// Замінює ручні res.writeHead/res.end на reply.send/reply.status
// Замінює ручну перевірку 404 на reply.notFound() з @fastify/sensible
// Валідація прибрана - тепер відбувається автоматично через JSON Schema в роутах
import * as studentService from '#services/student.service';
import { MESSAGES } from '#constants/messages';

// Fastify автоматично парсить querystring через schema
export const getAll = async (request, reply) => {
  const students = studentService.getAll();
  return reply.send(students);
};

// request.params.id вже integer - Fastify конвертує через params schema
export const getById = async (request, reply) => {
  const student = studentService.getById(request.params.id);
  // throw замість ручного res.writeHead(404) - передається до setErrorHandler
  if (!student) throw reply.notFound(MESSAGES.STUDENT_NOT_FOUND);
  return reply.send(student);
};

// request.body автоматично розпарсений і валідований через body schema
export const create = async (request, reply) => {
  const student = studentService.create(request.body);
  return reply.status(201).send(student);
};

export const update = async (request, reply) => {
  const student = studentService.update(request.params.id, request.body);
  if (!student) throw reply.notFound(MESSAGES.STUDENT_NOT_FOUND);
  return reply.send(student);
};

export const patch = async (request, reply) => {
  const student = studentService.patch(request.params.id, request.body);
  if (!student) throw reply.notFound(MESSAGES.STUDENT_NOT_FOUND);
  return reply.send(student);
};

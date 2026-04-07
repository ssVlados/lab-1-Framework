// Централізований обробник помилок - замінює розрізнені try/catch блоки
// Fastify автоматично передає сюди будь-яку помилку з роутів
export const errorHandler = (error, request, reply) => {
  request.log.error({ err: error, method: request.method, url: request.url });
  reply.status(error.statusCode ?? 500).send({
    statusCode: error.statusCode ?? 500,
    error: error.name,
    message: error.message,
  });
};

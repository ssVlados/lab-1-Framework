import { buildApp } from './app.js';

// Замінює server.close() - коректне завершення роботи Fastify
const gracefulShutdown = async (signal, fastify) => {
  fastify.log.info(`Received signal: ${signal}`);
  // Примусове завершення через 10с якщо щось зависло
  setTimeout(() => process.exit(1), 10000).unref();
  await fastify.close(); // закриває сервер + викликає onClose хук
  process.exit(0);
};

const start = async () => {
  const fastify = await buildApp();

  // Збережено з Lab_3 - обробка сигналів ОС
  process.on('SIGINT', () => gracefulShutdown('SIGINT', fastify));
  process.on('SIGTERM', () => gracefulShutdown('SIGTERM', fastify));

  // Збережено з Lab_3 - глобальні обробники Node.js процесу
  // Відрізняються від setErrorHandler - перехоплюють помилки ПОЗА межами HTTP запитів
  process.on('uncaughtException', (err) => {
    fastify.log.fatal({ err }, 'uncaughtException');
    gracefulShutdown('uncaughtException', fastify);
  });
  process.on('unhandledRejection', (err) => {
    fastify.log.fatal({ err }, 'unhandledRejection');
    gracefulShutdown('unhandledRejection', fastify);
  });

  // Замінює server.listen() - порт і хост беремо з fastify.config
  await fastify.listen({
    port: fastify.config.PORT,
    host: fastify.config.HOSTNAME,
  });
};

start();

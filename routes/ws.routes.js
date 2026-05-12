import { eventBus } from '#utils/eventBus';
import * as studentService from '#services/student.service';

export async function wsRoutes(fastify) {
  fastify.get('/ws', { websocket: true }, (connection) => {
    // При підключенні надсилаємо поточний список студентів
    studentService.getAll().then((students) => {
      connection.socket.send(JSON.stringify({ event: 'init', data: students }));
    });

    const onCreated = (data) => {
      connection.socket.send(JSON.stringify({ event: 'created', data }));
    };
    const onUpdated = (data) => {
      connection.socket.send(JSON.stringify({ event: 'updated', data }));
    };
    const onDeleted = (id) => {
      connection.socket.send(JSON.stringify({ event: 'deleted', id }));
    };

    eventBus.on('created', onCreated);
    eventBus.on('updated', onUpdated);
    eventBus.on('deleted', onDeleted);

    connection.socket.on('close', () => {
      eventBus.off('created', onCreated);
      eventBus.off('updated', onUpdated);
      eventBus.off('deleted', onDeleted);
      fastify.log.info('WebSocket client disconnected');
    });
  });
}

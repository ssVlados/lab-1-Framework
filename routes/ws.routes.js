import { eventBus } from '#utils/eventBus';
import * as studentService from '#services/student.service';

export async function wsRoutes(fastify) {
  fastify.get('/ws', { websocket: true }, async (socket) => {
    fastify.log.info('WebSocket client connected');

    try {
      const students = await studentService.getAll();
      fastify.log.info({ count: students.length }, 'Sending init');
      socket.send(JSON.stringify({ event: 'init', data: students }));
    } catch (err) {
      fastify.log.error(err, 'Failed to send init');
    }

    const onCreated = (data) => {
      socket.send(JSON.stringify({ event: 'created', data }));
    };
    const onUpdated = (data) => {
      socket.send(JSON.stringify({ event: 'updated', data }));
    };
    const onDeleted = (id) => {
      socket.send(JSON.stringify({ event: 'deleted', id }));
    };

    eventBus.on('created', onCreated);
    eventBus.on('updated', onUpdated);
    eventBus.on('deleted', onDeleted);

    socket.on('close', () => {
      eventBus.off('created', onCreated);
      eventBus.off('updated', onUpdated);
      eventBus.off('deleted', onDeleted);
      fastify.log.info('WebSocket client disconnected');
    });
  });
}

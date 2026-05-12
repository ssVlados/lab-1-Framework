// Шина подій між REST контролерами та WebSocket обробником
// EventEmitter як посередник - контролер не знає про WebSocket
import { EventEmitter } from 'events';

export const eventBus = new EventEmitter();

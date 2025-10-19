import { Server } from 'socket.io';
import { SchedulerService } from './services/scheduler';

// Inicializar o scheduler
const scheduler = SchedulerService.getInstance();

export const setupSocket = (io: Server) => {
  // Iniciar o scheduler quando o servidor iniciar
  scheduler.start();

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
    
    // Handle messages
    socket.on('message', (msg: { text: string; senderId: string }) => {
      // Echo: broadcast message only the client who send the message
      socket.emit('message', {
        text: `Echo: ${msg.text}`,
        senderId: 'system',
        timestamp: new Date().toISOString(),
      });
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });

    // Send welcome message
    socket.emit('message', {
      text: 'Welcome to WebSocket Echo Server!',
      senderId: 'system',
      timestamp: new Date().toISOString(),
    });
  });

  // Parar o scheduler quando o processo terminar
  process.on('SIGINT', () => {
    scheduler.stop();
    process.exit(0);
  });

  process.on('SIGTERM', () => {
    scheduler.stop();
    process.exit(0);
  });
};
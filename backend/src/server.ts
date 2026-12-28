import { createServer } from 'node:http';
import { createApp } from './app.js';
import { env } from './config/env.js';
import { prisma } from './db/prisma.js';
import { errorFields, logLine } from './lib/log.js';
import { attachRealtime, closeRealtime } from './realtime/hub.js';

// The API and the live updates (WebSocket, /socket.io) share one port.
const server = createServer(createApp());
attachRealtime(server);
server.listen(env.PORT, () => {
  console.info(`OurBoutique API on http://localhost:${env.PORT}/api (${env.NODE_ENV}) · live on /socket.io · storage=${env.STORAGE_DRIVER} · push=${env.PUSH_DRIVER} · otp=${env.OTP_DRIVER}`);
});

/** pm2 / systemd stop: finish open requests, then close the database pool. */
function shutdown(signal: string) {
  console.info(`${signal} received, shutting down…`);
  void closeRealtime();
  server.close(async () => {
    await prisma.$disconnect().catch(() => undefined);
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('unhandledRejection', err => logLine('error', 'unhandled_rejection', errorFields(err)));
// A crash leaves the process in an unknown state: log it and exit; pm2 / systemd starts it again.
process.on('uncaughtException', err => {
  logLine('error', 'uncaught_exception', errorFields(err));
  process.exit(1);
});

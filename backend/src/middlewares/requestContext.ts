import { randomUUID } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';
import { logLine } from '../lib/log.js';

declare module 'express-serve-static-core' {
  interface Request {
    /** Sent back as X-Request-Id and written in every log line about this request. */
    id: string;
  }
}

const SAFE_ID = /^[A-Za-z0-9-]{8,64}$/;

/**
 * Gives every request an id (nginx's, if it sent a sane one) and times it: the time is sent back in
 * Server-Timing, and a request slower than SLOW_REQUEST_MS is logged.
 */
export function requestContext(req: Request, res: Response, next: NextFunction) {
  const incoming = req.get('x-request-id');
  req.id = incoming && SAFE_ID.test(incoming) ? incoming : randomUUID();
  res.setHeader('X-Request-Id', req.id);
  const started = process.hrtime.bigint();
  const writeHead = res.writeHead;
  // Server-Timing has to go out with the headers, so it is added just before they are written.
  res.writeHead = function (this: Response, ...args: Parameters<Response['writeHead']>) {
    const ms = Number(process.hrtime.bigint() - started) / 1e6;
    if (!this.headersSent) this.setHeader('Server-Timing', `app;dur=${ms.toFixed(1)}`);
    return writeHead.apply(this, args);
  } as Response['writeHead'];
  res.on('finish', () => {
    const ms = Number(process.hrtime.bigint() - started) / 1e6;
    if (env.SLOW_REQUEST_MS > 0 && ms >= env.SLOW_REQUEST_MS) {
      logLine('warn', 'slow_request', { requestId: req.id, method: req.method, path: req.baseUrl + req.path, status: res.statusCode, ms: Math.round(ms) });
    }
  });
  next();
}

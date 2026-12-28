import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { Prisma } from '../generated/prisma/client.js';
import { ApiError } from '../lib/ApiError.js';
import { HttpStatus } from '../lib/httpStatus.js';
import { errorFields, logLine } from '../lib/log.js';
import { Messages } from '../lib/messages.js';
import { fieldErrors } from '../lib/validate.js';
import { z } from '../lib/zod.js';
import { MAX_UPLOAD_MB } from '../services/uploads.js';

type ErrorBody = { message: string; code: string; fields?: Record<string, string> };

export function notFoundRoute(_req: Request, res: Response) {
  res.status(HttpStatus.NOT_FOUND).json({ message: Messages.routeNotFound, code: 'route_not_found' } satisfies ErrorBody);
}

/** Driver / Prisma codes that mean "the database can't be reached" (down, wrong password, pool exhausted). */
const DB_DOWN_CODES = new Set([
  'ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND', 'ECONNRESET', 'EHOSTUNREACH',
  'ER_ACCESS_DENIED_ERROR', 'ER_BAD_DB_ERROR', 'ER_GET_CONNECTION_TIMEOUT', 'ER_CONNECTION_TIMEOUT',
  'P1001', 'P1002', 'P1003', 'P1017',
  // mariadb driver: pool timeout, connect timeout, socket closed · MySQL: access denied, unknown database
  '45028', '45012', '45009', '1045', '1049',
]);
const DB_DOWN_KINDS = new Set(['DatabaseNotReachable', 'DatabaseDoesNotExist', 'DatabaseAccessDenied', 'AuthenticationFailed', 'ConnectionClosed', 'SocketTimeout', 'TooManyConnections']);

function isDatabaseDown(err: unknown) {
  if (err instanceof Prisma.PrismaClientInitializationError) return true;
  const e = err as { code?: unknown; cause?: { code?: unknown }; meta?: { driverAdapterError?: { cause?: { code?: unknown; originalCode?: unknown; kind?: unknown } } } };
  const adapter = e?.meta?.driverAdapterError?.cause;
  const codes = [e?.code, e?.cause?.code, adapter?.code, adapter?.originalCode].filter(c => c !== undefined).map(String);
  return codes.some(c => DB_DOWN_CODES.has(c)) || (typeof adapter?.kind === 'string' && DB_DOWN_KINDS.has(adapter.kind));
}

/** Maps any error to { message, code, fields? } with a friendly message. Never leaks internals. */
function toResponse(err: unknown): { status: number; body: ErrorBody; retryAfter?: number } {
  if (err instanceof ApiError) {
    return {
      status: err.status,
      body: { message: err.message, code: err.code, ...(err.fields ? { fields: err.fields } : {}) },
      ...(err.retryAfter !== undefined ? { retryAfter: err.retryAfter } : {}),
    };
  }
  if (err instanceof z.ZodError) {
    return { status: HttpStatus.UNPROCESSABLE, body: { message: Messages.checkFields, code: 'validation_failed', fields: fieldErrors(err) } };
  }
  if (isDatabaseDown(err)) return { status: HttpStatus.SERVICE_UNAVAILABLE, body: { message: Messages.unavailable, code: 'unavailable' } };
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') return { status: HttpStatus.CONFLICT, body: { message: Messages.alreadyExists, code: 'already_exists' } };
    if (err.code === 'P2025') return { status: HttpStatus.NOT_FOUND, body: { message: Messages.notFound, code: 'not_found' } };
    if (err.code === 'P2003') return { status: HttpStatus.CONFLICT, body: { message: Messages.inUse, code: 'in_use' } };
  }
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') return { status: HttpStatus.PAYLOAD_TOO_LARGE, body: { message: Messages.uploadTooBig(MAX_UPLOAD_MB), code: 'file_too_big' } };
    return { status: HttpStatus.BAD_REQUEST, body: { message: Messages.uploadMissing, code: 'upload_invalid' } };
  }
  const e = err as { type?: string; status?: number };
  if (e?.type === 'entity.parse.failed') return { status: HttpStatus.BAD_REQUEST, body: { message: Messages.badJson, code: 'bad_json' } };
  if (e?.type === 'entity.too.large') return { status: HttpStatus.PAYLOAD_TOO_LARGE, body: { message: Messages.uploadTooBig(1), code: 'body_too_large' } };
  return { status: HttpStatus.INTERNAL, body: { message: Messages.generic, code: 'internal_error' } };
}

// Express recognises an error handler by its four arguments.
export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  const { status, body, retryAfter } = toResponse(err);
  const where = { requestId: req.id, method: req.method, path: req.baseUrl + req.path };
  if (status === HttpStatus.SERVICE_UNAVAILABLE) logLine('warn', 'database_unreachable', where);
  else if (status >= 500) logLine('error', 'request_failed', { ...where, ...errorFields(err) });
  if (retryAfter !== undefined) res.set('Retry-After', String(retryAfter));
  if (res.headersSent) return;
  res.status(status).json(body);
}

import type { Response } from 'express';
import { HttpStatus } from './httpStatus.js';
import type { PageMeta } from './list.js';

/**
 * Every success response has the same shape:
 *   { data, message? }            — one thing
 *   { data: [...], meta, message? } — a page of a list
 * `message` (optional) is a friendly sentence the app may show in the snackbar.
 */
export function ok<T>(res: Response, data: T, message?: string) {
  return res.status(HttpStatus.OK).json(message ? { data, message } : { data });
}

export function created<T>(res: Response, data: T, message?: string) {
  return res.status(HttpStatus.CREATED).json(message ? { data, message } : { data });
}

export function page<T>(res: Response, items: T[], meta: PageMeta, message?: string) {
  return res.status(HttpStatus.OK).json(message ? { data: items, meta, message } : { data: items, meta });
}

export function done(res: Response, message: string) {
  return res.status(HttpStatus.OK).json({ data: null, message });
}

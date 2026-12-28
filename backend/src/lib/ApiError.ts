import { HttpStatus } from './httpStatus.js';
import { Messages } from './messages.js';

/** Per-field messages for forms: { phone: 'Enter a valid 10-digit mobile number.' } */
export type FieldErrors = Record<string, string>;

/**
 * An error the client should see. `message` is shown to people as-is (snackbar), so keep it friendly.
 * `code` is a stable machine-readable name the apps can branch on.
 */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly code: string = 'error',
    readonly fields?: FieldErrors,
    /** Seconds until the client may retry (sent as Retry-After). */
    readonly retryAfter?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const badRequest = (message: string, code = 'bad_request', fields?: FieldErrors) => new ApiError(HttpStatus.BAD_REQUEST, message, code, fields);
export const invalid = (fields: FieldErrors, message: string = Messages.checkFields) => new ApiError(HttpStatus.UNPROCESSABLE, message, 'validation_failed', fields);
export const unauthorized = (message: string = Messages.signInNeeded, code = 'unauthorized') => new ApiError(HttpStatus.UNAUTHORIZED, message, code);
export const forbidden = (message: string = Messages.noAccess, code = 'forbidden') => new ApiError(HttpStatus.FORBIDDEN, message, code);
export const notFound = (message: string = Messages.notFound) => new ApiError(HttpStatus.NOT_FOUND, message, 'not_found');
export const conflict = (message: string, code = 'conflict') => new ApiError(HttpStatus.CONFLICT, message, code);
export const tooMany = (message: string = Messages.tooMany, retryAfter?: number) => new ApiError(HttpStatus.TOO_MANY_REQUESTS, message, 'too_many_requests', undefined, retryAfter);
export const unavailable = (message: string = Messages.unavailable) => new ApiError(HttpStatus.SERVICE_UNAVAILABLE, message, 'unavailable');

import type { ZodType } from 'zod';
import { invalid, type FieldErrors } from './ApiError.js';
import { z } from './zod.js';

/** Turns zod issues into { field: message }, first message per field. */
export function fieldErrors(error: z.ZodError): FieldErrors {
  const fields: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.length ? issue.path.join('.') : 'form';
    fields[key] ??= issue.message;
  }
  return fields;
}

/** Parses request input; throws a 422 with friendly per-field messages when it doesn't fit. */
export function parse<S extends ZodType>(schema: S, input: unknown): z.output<S> {
  const result = schema.safeParse(input);
  if (!result.success) throw invalid(fieldErrors(result.error));
  return result.data;
}

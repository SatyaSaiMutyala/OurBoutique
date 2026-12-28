import { z } from '../../lib/zod.js';

/** One location from the phone. */
export const tripPointBody = z
  .object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
    accuracy: z.number().min(0).max(100_000).nullable().optional(),
  })
  .strict();

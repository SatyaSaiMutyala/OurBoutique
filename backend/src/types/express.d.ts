import type { AuthContext } from '../middlewares/auth.js';

declare module 'express-serve-static-core' {
  interface Request {
    /** Set by `authenticate` for signed-in requests. */
    auth?: AuthContext;
  }
}

export {};

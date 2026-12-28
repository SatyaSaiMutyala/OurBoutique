import './lib/zod.js';
import { resolve } from 'node:path';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { corsOrigins, env, isProduction, isTest } from './config/env.js';
import { errorHandler, notFoundRoute } from './middlewares/error.js';
import { apiLimiter } from './middlewares/rateLimit.js';
import { requestContext } from './middlewares/requestContext.js';
import { razorpayWebhook } from './modules/payments/webhook.routes.js';
import { routes } from './routes.js';
import { afterResponseQueue } from './services/afterResponse.js';

morgan.token('id', req => (req as express.Request).id);

/** Builds the Express app (server.ts starts it; tests use it directly). */
export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  if (env.TRUST_PROXY) app.set('trust proxy', 1);
  // Request id + timing first, so every later log line and error can name the request.
  app.use(requestContext);
  // Notifications wait for the answer (and are dropped when it failed).
  app.use(afterResponseQueue);

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(
    cors({
      // Mobile apps send no Origin header and are always allowed; browsers only from the listed sites.
      origin: (origin, cb) => cb(null, !origin || corsOrigins.includes(origin)),
      credentials: true,
      maxAge: 86_400,
      // The apps may read these (support can ask for the request id).
      exposedHeaders: ['X-Request-Id', 'Retry-After'],
    }),
  );
  // Razorpay signs the raw body: this route reads it before the JSON parser.
  app.use('/api/payments/razorpay/webhook', razorpayWebhook);
  app.use(express.json({ limit: '1mb' }));
  // Production: one line a request with its id and time (search the logs by the X-Request-Id a user reports).
  if (!isTest) app.use(morgan(isProduction ? ':remote-addr :id ":method :url" :status :res[content-length] :response-time ms ":user-agent"' : 'dev'));

  // Local photo storage (S3 serves its own files in production).
  if (env.STORAGE_DRIVER === 'local') {
    app.use('/uploads', express.static(resolve(env.UPLOAD_DIR), { maxAge: '365d', immutable: true, fallthrough: false, index: false }));
  }

  app.use('/api', apiLimiter, routes);
  app.use(notFoundRoute);
  app.use(errorHandler);
  return app;
}

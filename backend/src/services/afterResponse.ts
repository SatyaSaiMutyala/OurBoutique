import { AsyncLocalStorage } from 'node:async_hooks';
import type { NextFunction, Request, Response } from 'express';

type Job = () => Promise<void>;
const store = new AsyncLocalStorage<Job[]>();
const running = new Set<Promise<void>>();

function run(job: Job) {
  const p = job()
    .catch(err => console.error('[after response] failed', err))
    .finally(() => running.delete(p));
  running.add(p);
}

/**
 * Work that should happen only once the change it is about is saved: notifications, pushes. Inside a
 * request it waits for the answer and is dropped when the request failed (a rolled-back change never
 * notifies anyone). Outside a request (seed, scripts) it starts at once. It never fails the caller.
 */
export function afterResponse(job: Job) {
  const queue = store.getStore();
  if (queue) queue.push(job);
  else run(job);
}

/** Express middleware: gives each request its queue and runs it after a successful answer. */
export function afterResponseQueue(_req: Request, res: Response, next: NextFunction) {
  const queue: Job[] = [];
  res.on('finish', () => {
    if (res.statusCode < 400) queue.forEach(run);
  });
  store.run(queue, next);
}

/** Tests: waits until every job started so far (and the jobs they started) has finished. */
export async function afterResponseSettled() {
  // A finished response may still be about to start its jobs (the 'finish' event): give it a turn.
  await new Promise(r => setImmediate(r));
  while (running.size) await Promise.all(running);
}

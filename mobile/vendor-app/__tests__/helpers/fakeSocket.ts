/**
 * A stand-in for socket.io-client in tests: no network. Each io() call is one open socket; a test
 * plays the server with `liveSend` (a `changed` message to every open socket).
 */
type Handler = (...args: unknown[]) => void;

export type FakeSocket = {
  auth: unknown;
  handlers: Map<string, Handler[]>;
  closed: boolean;
  connected: boolean;
  /** What the app sent the server (`trip:send` points…). */
  emitted: Array<{ event: string; payload: unknown }>;
  emit: (event: string, ...args: unknown[]) => FakeSocket;
  on: (event: string, h: Handler) => FakeSocket;
  removeAllListeners: () => FakeSocket;
  close: () => FakeSocket;
  connect: () => FakeSocket;
};

export const fakeSockets: FakeSocket[] = [];

/** How the fake server answers what the app emits (default: a trip point is taken, the trip goes on). */
export const socketAnswers: Record<string, unknown> = {};
const answerOf = (event: string) => (event in socketAnswers ? socketAnswers[event] : event === 'trip:send' ? { ok: true, active: true } : { ok: true });

/** Everything the app's sockets emitted for this event. */
export const emittedOf = (event: string) => fakeSockets.flatMap(s => s.emitted.filter(e => e.event === event).map(e => e.payload));

function fire(s: FakeSocket, event: string, ...args: unknown[]) {
  if (event === 'connect') s.connected = true;
  if (event === 'disconnect') s.connected = false;
  for (const h of s.handlers.get(event) ?? []) h(...args);
}

export function io(_url: string, opts: { auth?: unknown } = {}): FakeSocket {
  const s: FakeSocket = {
    auth: opts.auth,
    handlers: new Map(),
    closed: false,
    connected: false,
    emitted: [],
    emit(event, ...args) {
      const ack = typeof args[args.length - 1] === 'function' ? (args.pop() as Handler) : null;
      s.emitted.push({ event, payload: args[0] });
      if (ack) Promise.resolve().then(() => ack(answerOf(event)));
      return s;
    },
    on(event, h) {
      s.handlers.set(event, [...(s.handlers.get(event) ?? []), h]);
      return s;
    },
    removeAllListeners() {
      s.handlers.clear();
      return s;
    },
    close() {
      s.closed = true;
      s.connected = false;
      return s;
    },
    connect() {
      Promise.resolve().then(() => fire(s, 'connect'));
      return s;
    },
  };
  fakeSockets.push(s);
  Promise.resolve().then(() => !s.closed && fire(s, 'connect'));
  return s;
}

/** The server says something changed. */
export function liveSend(message: unknown, event = 'changed') {
  for (const s of fakeSockets) if (!s.closed) fire(s, event, message);
}

/** The connection dropped and came back. */
export function liveReconnect() {
  for (const s of fakeSockets) if (!s.closed) fire(s, 'connect');
}

/** The server refuses the socket's token (it expired). */
export function liveRefuse(reason = 'session_expired') {
  for (const s of fakeSockets) if (!s.closed) fire(s, 'connect_error', new Error(reason));
}

/** The token a socket would log in with now (its `auth` callback). */
export function liveToken(s: FakeSocket): string {
  let token = '';
  (s.auth as (cb: (a: { token: string }) => void) => void)(a => (token = a.token));
  return token;
}

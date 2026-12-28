export type PushMessage = {
  title: string;
  body: string;
  /** Where the app opens, e.g. { screen: 'TrackOrder', orderId: 'MB1045' }. Values must be strings. */
  data?: Record<string, string>;
};

/** Sends push messages. "log" prints them during development; "fcm" uses Firebase. */
export interface PushSender {
  readonly name: 'log' | 'fcm';
  /** Returns the tokens Firebase says are dead (app uninstalled, token rotated) so they can be removed. */
  send(tokens: string[], message: PushMessage): Promise<{ invalidTokens: string[] }>;
}

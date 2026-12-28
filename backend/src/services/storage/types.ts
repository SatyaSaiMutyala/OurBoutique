/** Where photos and files live. Local folder during development, S3 on AWS — same calls. */
export interface Storage {
  readonly name: 'local' | 's3';
  /** Saves bytes under `key` (e.g. "dress-photo/2026/12/ck123.webp") and returns its public URL. */
  put(input: { key: string; body: Buffer; contentType: string }): Promise<{ url: string }>;
  remove(key: string): Promise<void>;
  urlFor(key: string): string;
}

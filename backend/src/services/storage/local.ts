import { mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve, sep } from 'node:path';
import type { Storage } from './types.js';

/** Files under UPLOAD_DIR, served by the API at /uploads/<key>. */
export function localStorage(uploadDir: string, publicBaseUrl: string): Storage {
  const root = resolve(uploadDir);
  const pathFor = (key: string) => {
    const full = resolve(root, key);
    if (!full.startsWith(root + sep)) throw new Error(`Unsafe storage key: ${key}`);
    return full;
  };
  const base = publicBaseUrl.replace(/\/$/, '');
  return {
    name: 'local',
    urlFor: key => `${base}/uploads/${key}`,
    async put({ key, body }) {
      const file = pathFor(key);
      await mkdir(dirname(file), { recursive: true });
      await writeFile(file, body);
      return { url: `${base}/uploads/${key}` };
    },
    async remove(key) {
      await rm(pathFor(key), { force: true });
    },
  };
}

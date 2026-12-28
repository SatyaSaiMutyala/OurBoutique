import { DeleteObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import type { Storage } from './types.js';

/**
 * AWS S3. Credentials come from the server's IAM role (recommended on EC2) or the standard
 * AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY variables. Files are immutable (new key per upload),
 * so they are cached for a year.
 */
export function s3Storage(opts: { region: string; bucket: string; publicBaseUrl?: string }): Storage {
  const client = new S3Client({ region: opts.region });
  const base = (opts.publicBaseUrl ?? `https://${opts.bucket}.s3.${opts.region}.amazonaws.com`).replace(/\/$/, '');
  return {
    name: 's3',
    urlFor: key => `${base}/${key}`,
    async put({ key, body, contentType }) {
      await client.send(
        new PutObjectCommand({
          Bucket: opts.bucket,
          Key: key,
          Body: body,
          ContentType: contentType,
          CacheControl: 'public, max-age=31536000, immutable',
        }),
      );
      return { url: `${base}/${key}` };
    },
    async remove(key) {
      await client.send(new DeleteObjectCommand({ Bucket: opts.bucket, Key: key }));
    },
  };
}

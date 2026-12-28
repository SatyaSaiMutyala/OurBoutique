import { SERVICES } from '../contract';
import type { ServiceEntry } from '../types/models';
import { images } from './images';

const SERVICE_IMAGE: Record<string, string> = {
  blouse: images.services.blouse,
  kurthi: images.services.kurthi,
  'saree-blouse': images.services.sareeBlouse,
  lehenga: images.services.lehenga,
  gown: images.services.gown,
};

/** The panel's own picture for a service until the admin uploads a photo. */
export const serviceImage = (id: string) => SERVICE_IMAGE[id] ?? images.services.blouse;

/** Shown only until the API answers. */
export const seedServices: ServiceEntry[] = SERVICES.map(s => ({ ...s, image: serviceImage(s.id) }));

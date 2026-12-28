import { APP_CONTENT } from '../contract';
import type { Look } from '../types/models';
import { photoUrl } from './boutiqueAssets';

const build = (): Look[] =>
  APP_CONTENT.looks
    .filter(l => l.active)
    .map(l => ({ id: l.id, title: l.title, boutiqueId: l.boutiqueId, categoryId: l.itemId, price: l.price, image: photoUrl(l.image) ?? '' }))
    .filter(l => l.image);

/**
 * Style inspiration / lookbook — the admin's looks (App content). "Get this stitched →" starts a
 * booking with this look as the reference photo. Updated in place when the config arrives.
 */
export const looks: Look[] = build();

/** Called when the admin's content arrives (services/config/liveConfig.ts). */
export function syncLooks() {
  looks.splice(0, looks.length, ...build());
}

export const findLook = (id: string | null | undefined) => looks.find(l => l.id === id);

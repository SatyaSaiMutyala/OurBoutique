/* GENERATED from shared/contract — do not edit here. Run `node scripts/sync-contract.mjs`. */
/**
 * TAILORING SERVICES — added by the admin (admin panel → Services); every boutique sets its own prices.
 *
 *   service (Blouse, Kurthi, …)
 *     ├─ sub-services, only when the admin adds them (Kurthi → Kurthi Set, Anarkali, Straight, Printed, Designer)
 *     └─ design levels, only when the admin adds them (Basic · Medium · Heavy · Custom / Bridal)
 *
 * A customer books an ITEM: a sub-service, or the service itself when it has none.
 * Price of one piece = the boutique's "starting from" price of the item
 *                    + the boutique's extra charge for the chosen design level of that service.
 * A "quote" design level (Custom / Bridal) has no fixed charge: the tailor adds it at the home visit.
 */

export type DesignKind = 'included' | 'extra' | 'quote';

export type DesignLevel = {
  id: string;
  name: string;
  /** "Simple stitching, no heavy work" */
  description: string;
  /** included = no extra charge · extra = the boutique's charge · quote = priced at the home visit */
  kind: DesignKind;
};

/** `image`: the admin's photo (an upload); empty → the service's photo, then the app's own picture. */
export type SubService = { id: string; name: string; image?: string | null };

export type ServiceDef = {
  id: string;
  name: string;
  /** The admin's photo (an upload); empty → the app's own picture for the service. */
  image?: string | null;
  /** Empty: the service itself is booked. */
  subServices: SubService[];
  /** Empty: no design choice for this service. */
  designLevels: DesignLevel[];
  /** Customers only see active services. */
  active: boolean;
};

/** The four design levels of the design ("Design-Based Additional Charges"). */
export const STANDARD_DESIGN_LEVELS: DesignLevel[] = [
  { id: 'basic', name: 'Basic Design', description: 'Simple stitching, no heavy work', kind: 'included' },
  { id: 'medium', name: 'Medium Design', description: 'Piping, pleats, basic detailing', kind: 'extra' },
  { id: 'heavy', name: 'Heavy Design', description: 'Heavy patterns, detailed work', kind: 'extra' },
  { id: 'custom', name: 'Custom / Bridal Design', description: 'Special embroidery & complex patterns', kind: 'quote' },
];

/** The starting services (a new database is seeded with these). */
export const DEFAULT_SERVICES: readonly ServiceDef[] = [
  { id: 'blouse', name: 'Blouse', subServices: [], designLevels: STANDARD_DESIGN_LEVELS, active: true },
  {
    id: 'kurthi',
    name: 'Kurthi',
    subServices: [
      { id: 'kurti-set', name: 'Kurthi Set' },
      { id: 'anarkali', name: 'Anarkali Kurthi' },
      { id: 'straight-kurthi', name: 'Straight Kurthi' },
      { id: 'printed-kurthi', name: 'Printed Kurthi' },
      { id: 'designer-kurthi', name: 'Designer Kurthi' },
    ],
    designLevels: STANDARD_DESIGN_LEVELS,
    active: true,
  },
  { id: 'saree-blouse', name: 'Saree Blouse', subServices: [], designLevels: STANDARD_DESIGN_LEVELS, active: true },
  { id: 'lehenga', name: 'Lehenga Choli', subServices: [], designLevels: STANDARD_DESIGN_LEVELS, active: true },
  { id: 'gown', name: 'Gown', subServices: [], designLevels: STANDARD_DESIGN_LEVELS, active: true },
];

/** `image`: the admin's photo for it (the type's, else its service's), null → the app's own picture. */
export type ServiceItem = { id: string; name: string; serviceId: string; image: string | null };

/**
 * The current services: the defaults, then the admin's list once an app has loaded it from the API
 * (`applyAppConfig`). Customers see only active ones. The array is updated in place: read it at use time.
 */
export const SERVICES: ServiceDef[] = DEFAULT_SERVICES.map(s => ({ ...s }));

const itemsOf = (list: readonly ServiceDef[]): ServiceItem[] =>
  list
    .filter(s => s.active)
    .flatMap(s =>
      s.subServices.length
        ? s.subServices.map(sub => ({ id: sub.id, name: sub.name, serviceId: s.id, image: sub.image || s.image || null }))
        : [{ id: s.id, name: s.name, serviceId: s.id, image: s.image || null }],
    );

/** Everything a customer can book, in admin order (sub-services replace their service). Updated with SERVICES. */
export const SERVICE_ITEMS: ServiceItem[] = itemsOf(SERVICES);

/** Used by `applyAppConfig` only: replaces the services in place (every import keeps the same array). */
export function setServices(list: readonly ServiceDef[]) {
  const next = list.map(s => ({
    id: s.id,
    name: s.name,
    image: s.image ?? null,
    active: s.active,
    subServices: s.subServices.map(t => ({ id: t.id, name: t.name, image: t.image ?? null })),
    designLevels: s.designLevels.map(l => ({ id: l.id, name: l.name, description: l.description, kind: l.kind })),
  }));
  SERVICES.splice(0, SERVICES.length, ...next);
  SERVICE_ITEMS.splice(0, SERVICE_ITEMS.length, ...itemsOf(next));
}

export const findServiceItem = (itemId: string) => SERVICE_ITEMS.find(i => i.id === itemId);
export const findService = (serviceId: string) => SERVICES.find(s => s.id === serviceId);
/** The service an item belongs to (the item itself when it has no sub-services). */
export const serviceOfItem = (itemId: string) => findService(findServiceItem(itemId)?.serviceId ?? itemId);
export const designLevelsOfItem = (itemId: string) => serviceOfItem(itemId)?.designLevels ?? [];
export const findDesignLevel = (itemId: string, levelId: string | undefined) =>
  designLevelsOfItem(itemId).find(l => l.id === levelId);
/** The level picked when the customer chooses nothing: the first "included" one. */
export const defaultDesignLevel = (itemId: string) =>
  designLevelsOfItem(itemId).find(l => l.kind === 'included')?.id ?? designLevelsOfItem(itemId)[0]?.id;

/* ─── A boutique's prices ─────────────────────────────────────── */

export type RateCard = {
  /** "Starting from" price per item id. Items without a price are not offered. */
  prices: Record<string, number>;
  /** Extra charge per service id → design level id ("extra" levels only). */
  designCharges: Record<string, Record<string, number>>;
};

const STANDARD_PRICES: Record<string, number> = {
  blouse: 700,
  'kurti-set': 1000,
  anarkali: 1800,
  'straight-kurthi': 900,
  'printed-kurthi': 700,
  'designer-kurthi': 1500,
  'saree-blouse': 700,
  lehenga: 2000,
  gown: 1800,
};

const STANDARD_DESIGN_CHARGES: Record<string, Record<string, number>> = {
  blouse: { medium: 200, heavy: 400 },
  kurthi: { medium: 200, heavy: 400 },
  'saree-blouse': { medium: 200, heavy: 400 },
  lehenga: { medium: 500, heavy: 900 },
  gown: { medium: 300, heavy: 600 },
};

/** Same menu re-priced from a boutique's "Blouse from ₹X". */
const shifted = (blouseFrom: number): RateCard => ({
  prices: Object.fromEntries(Object.entries(STANDARD_PRICES).map(([id, p]) => [id, p + (blouseFrom - 700)])),
  designCharges: STANDARD_DESIGN_CHARGES,
});

/** Demo prices per boutique (what each boutique set in the partner app). */
export const RATE_CARDS: Record<string, RateCard> = {
  'sri-vani': shifted(700),
  'ritu-designer-studio': shifted(750),
  'manju-fashion-hub': shifted(650),
  'trendy-stitches': shifted(600),
  'elegant-trends': shifted(700),
  'lakshmi-tailors': shifted(650),
};

export const rateCardOf = (boutiqueId: string): RateCard => RATE_CARDS[boutiqueId] ?? shifted(700);

/** The apps call this with each boutique's prices from the API, so `rateCardOf` gives the live card. */
export function setRateCard(boutiqueId: string, card: RateCard) {
  RATE_CARDS[boutiqueId] = { prices: { ...card.prices }, designCharges: Object.fromEntries(Object.entries(card.designCharges).map(([id, levels]) => [id, { ...levels }])) };
}

export type PiecePrice = {
  /** Starting-from price of the item. */
  base: number;
  /** Design extra (0 for included or quote levels). */
  design: number;
  /** base + design */
  total: number;
  /** The design is priced by the tailor at the home visit. */
  quoteAtVisit: boolean;
};

/** Price of one piece of an item with a design level at a boutique. */
export function piecePrice(card: RateCard, itemId: string, levelId?: string): PiecePrice {
  const base = card.prices[itemId] ?? 0;
  const level = findDesignLevel(itemId, levelId);
  const serviceId = serviceOfItem(itemId)?.id ?? itemId;
  const design = level?.kind === 'extra' ? (card.designCharges[serviceId]?.[level.id] ?? 0) : 0;
  return { base, design, total: base + design, quoteAtVisit: level?.kind === 'quote' };
}

/** "+₹200" / "Included" / "Custom quotation" — the design tile caption. */
export function designChargeLabel(card: RateCard, serviceId: string, level: DesignLevel): string {
  if (level.kind === 'included') return 'Included';
  if (level.kind === 'quote') return 'Custom quotation';
  return `+ ₹${(card.designCharges[serviceId]?.[level.id] ?? 0).toLocaleString('en-IN')}`;
}

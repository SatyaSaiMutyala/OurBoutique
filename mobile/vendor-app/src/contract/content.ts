/* GENERATED from shared/contract — do not edit here. Run `node scripts/sync-contract.mjs`. */
/**
 * APP CONTENT (Phase 9) — what the admin edits on "App content" and every app shows: banners, the
 * shop's categories, looks (style inspiration), popular searches, FAQs, support contacts and policies.
 *
 *   GET /api/config → { …, content }       applyAppConfig puts it in APP_CONTENT (in place)
 *   GET /api/admin/content                 the admin's copy (same shape)
 *   PUT /api/admin/content/:section        one section at a time
 *
 * Pictures are an uploaded photo's URL, or a picture that ships with the apps ("asset:look/wine-gown").
 * FAQ answers may quote the admin's settings: {advancePct}, {fastrackFee}, {homeVisitFee}, {cashOption}.
 */
import { PLATFORM_SETTINGS } from './settings';
import { SHOP_CATEGORY_IDS, SHOP_CATEGORY_NAMES, type ShopCategoryId } from './products';

export type ContentBanner = { id: string; title: string; subtitle: string; image: string | null; link: string | null; active: boolean };
export type ContentShopCategory = { id: ShopCategoryId; name: string; image: string | null; active: boolean };
/** A look: "Get this stitched →" books `itemId` at `boutiqueId` with the photo as the reference. */
export type ContentLook = { id: string; title: string; boutiqueId: string; itemId: string; price: number; image: string | null; active: boolean };
export type FaqApp = 'customer' | 'partner';
export type ContentFaq = { id: string; app: FaqApp; q: string; a: string };
export type SupportContacts = {
  /** Customers: "+91 40 4567 8900" */
  phone: string;
  email: string;
  /** WhatsApp number (customers) */
  whatsapp: string;
  /** Boutiques' helpline */
  partnerPhone: string;
};
export type Policies = { terms: string; privacy: string; refunds: string };

export type AppContent = {
  banners: ContentBanner[];
  shopCategories: ContentShopCategory[];
  looks: ContentLook[];
  popularSearches: string[];
  faqs: ContentFaq[];
  support: SupportContacts;
  policies: Policies;
};

export type ContentSection = keyof AppContent;
export const CONTENT_SECTIONS: readonly ContentSection[] = ['banners', 'shopCategories', 'looks', 'popularSearches', 'faqs', 'support', 'policies'];

/** The admin panel and the API check the same limits. */
export const CONTENT_LIMITS = {
  banners: 10,
  looks: 24,
  popularSearches: 12,
  faqs: 40,
  titleMax: 60,
  subtitleMax: 120,
  searchMax: 30,
  questionMax: 160,
  answerMax: 1000,
  policyMax: 5000,
} as const;

const CATEGORY_ASSET: Record<ShopCategoryId, string> = {
  kurtis: 'asset:category/kurtis',
  'salwar-suits': 'asset:category/salwar-suits',
  lehengas: 'asset:category/lehengas',
  'western-dresses': 'asset:category/western-dresses',
  gowns: 'asset:category/gowns',
};

/** What a new database gets, and what the apps show until GET /api/config answers. */
export const DEFAULT_CONTENT: Readonly<AppContent> = {
  banners: [
    { id: 'bn-hero', title: 'Perfect fit, stitched at home', subtitle: 'Verified tailors visit, measure and deliver', image: 'asset:banner/hero', link: '/tailoring', active: true },
    { id: 'bn-shop', title: 'Shop Now · ready-made dresses', subtitle: 'From boutiques near you · free delivery', image: 'asset:banner/shop', link: '/shop', active: true },
    { id: 'bn-fastrack', title: 'Fastrack in 24 hrs', subtitle: 'When you need your outfit tomorrow', image: 'asset:banner/fastrack', link: '/tailoring', active: true },
    { id: 'bn-partner', title: 'Own a boutique? Partner with us', subtitle: 'More orders, weekly payouts', image: 'asset:banner/partner', link: '/partner', active: false },
  ],
  shopCategories: SHOP_CATEGORY_IDS.map(id => ({ id, name: SHOP_CATEGORY_NAMES[id], image: CATEGORY_ASSET[id], active: true })),
  looks: [
    { id: 'pink-chikankari', title: 'Pink chikankari kurti', boutiqueId: 'ritu-designer-studio', itemId: 'kurti-set', price: 1000, image: 'asset:look/pink-chikankari', active: true },
    { id: 'green-silk-blouse', title: 'Green silk blouse', boutiqueId: 'sri-vani', itemId: 'blouse', price: 700, image: 'asset:look/green-silk-blouse', active: true },
    { id: 'gold-maggam-blouse', title: 'Gold maggam blouse', boutiqueId: 'sri-vani', itemId: 'saree-blouse', price: 800, image: 'asset:look/gold-maggam-blouse', active: true },
    { id: 'emerald-zari-blouse', title: 'Emerald zari blouse', boutiqueId: 'sri-vani', itemId: 'blouse', price: 800, image: 'asset:look/emerald-zari-blouse', active: true },
    { id: 'bridal-lehenga', title: 'Bridal lehenga choli', boutiqueId: 'elegant-trends', itemId: 'lehenga', price: 2500, image: 'asset:look/bridal-lehenga', active: true },
    { id: 'festive-anarkali', title: 'Festive anarkali', boutiqueId: 'trendy-stitches', itemId: 'anarkali', price: 1500, image: 'asset:look/festive-anarkali', active: true },
    { id: 'maggam-saree-blouse', title: 'Saree blouse with maggam', boutiqueId: 'sri-vani', itemId: 'saree-blouse', price: 800, image: 'asset:look/maggam-saree-blouse', active: true },
    { id: 'wine-gown', title: 'Wine gown', boutiqueId: 'ritu-designer-studio', itemId: 'gown', price: 1800, image: 'asset:look/wine-gown', active: true },
  ],
  popularSearches: ['Kurti', 'Lehenga', 'Blouse', 'Sri Vani', 'Bridal', 'Western', 'Salwar', 'Gown'],
  faqs: [
    {
      id: 'f1',
      app: 'customer',
      q: 'Do I pay anything when I book?',
      a: 'No — booking is completely free. The tailor visits, takes your measurements and collects the fabric. Once the final bill is ready you pay {advancePct}% of it in the app, and stitching starts. The rest is paid at delivery — online in the app{cashOption}.',
    },
    {
      id: 'f2',
      app: 'customer',
      q: 'What is the visit code and why does it matter?',
      a: 'Every home visit gets a unique visit code. Share it with the tailor only after you have checked their photo and name in the app — this confirms the right person is collecting your fabric.',
    },
    {
      id: 'f3',
      app: 'customer',
      q: 'Do I need to choose neck or sleeve styles?',
      a: 'No. Pick a design level (Basic is included; Medium and Heavy add the boutique’s design charge; Custom / Bridal is quoted by the tailor), share a reference photo and any notes — your tailor finalises the design with you at the home visit.',
    },
    {
      id: 'f4',
      app: 'customer',
      q: 'What if the outfit doesn’t fit perfectly?',
      a: 'Free alterations are included within 7 days of delivery. Reach out from the order page and the boutique will pick it up from your home.',
    },
    {
      id: 'f5',
      app: 'customer',
      q: 'Can I book for more than one person?',
      a: 'Yes. The tailor measures everyone in the same home visit — no need to enter anything. Their measurements then appear under My measurements.',
    },
    {
      id: 'f6',
      app: 'customer',
      q: 'How does Fastrack work?',
      a: 'Choose Fastrack while booking and your outfit is stitched within 24 working hours of measurement for an extra ₹{fastrackFee}.',
    },
    { id: 'f7', app: 'partner', q: 'When does money reach my wallet?', a: 'When the order is delivered, your earning (order value minus our commission) is added to your wallet.' },
    { id: 'f8', app: 'partner', q: 'How often can I withdraw?', a: 'You can withdraw your wallet to your bank a few times a week (the limit is shown on Withdraw).' },
  ],
  support: { phone: '+91 40 4567 8900', email: 'help@mystyleboutique.in', whatsapp: '+91 40 4567 8900', partnerPhone: '1800 123 4567' },
  policies: {
    terms: 'By using My Style Boutique you agree to book home visits only for genuine orders, to share the visit code only with your verified tailor, and to pay the advance after measurements and the balance at delivery.',
    privacy: 'We collect your name, phone number, addresses and measurements only to provide our services. We never sell your data. Measurements are visible only to you and the boutique that stitches your order.',
    refunds: 'Bookings are free to cancel before the home visit. If a paid order is cancelled, the amount paid is refunded to the original payment method within 5–7 working days.',
  },
};

const copy = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

/** The content the apps show now (the admin's once the config has loaded). Lists are updated in place. */
export const APP_CONTENT: AppContent = copy(DEFAULT_CONTENT) as AppContent;

/** Puts the admin's content in place (same arrays and objects, so anything pointing at them stays current). */
export function setAppContent(content: Partial<AppContent>) {
  for (const key of CONTENT_SECTIONS) {
    const next = content[key];
    if (next === undefined) continue;
    const current = APP_CONTENT[key];
    if (Array.isArray(current)) (current as unknown[]).splice(0, current.length, ...copy(next as unknown[]));
    else Object.assign(current, copy(next));
  }
}

/** An FAQ answer with the admin's current numbers filled in. */
export function faqAnswer(text: string): string {
  return text
    .replace(/\{advancePct\}/g, String(PLATFORM_SETTINGS.advancePct))
    .replace(/\{fastrackFee\}/g, PLATFORM_SETTINGS.fastrackFee.toLocaleString('en-IN'))
    .replace(/\{homeVisitFee\}/g, PLATFORM_SETTINGS.homeVisitFee.toLocaleString('en-IN'))
    .replace(/\{cashOption\}/g, PLATFORM_SETTINGS.cashOnDelivery ? ', or in cash to the delivery partner' : '');
}

/** The FAQs one app shows, answers filled in. */
export const faqsFor = (app: FaqApp) => APP_CONTENT.faqs.filter(f => f.app === app).map(f => ({ ...f, a: faqAnswer(f.a) }));

/** "+91 40 4567 8900" → "+914045678900" (for tel: and wa.me links). */
export const phoneDigits = (label: string) => label.replace(/[^\d+]/g, '');

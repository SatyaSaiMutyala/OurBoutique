import { SERVICES, SHOP_CATEGORY_IDS, SHOP_CATEGORY_NAMES, type ShopCategoryId } from '../contract';
import type { Activity, AdminUser, Content, Coupon, Review, SentNotification, ServiceEntry } from '../types/models';
import { images } from './images';

const SERVICE_IMAGE: Record<string, string> = {
  blouse: images.services.blouse,
  kurthi: images.services.kurthi,
  'saree-blouse': images.services.sareeBlouse,
  lehenga: images.services.lehenga,
  gown: images.services.gown,
};

export const seedServices: ServiceEntry[] = SERVICES.map(s => ({ ...s, image: SERVICE_IMAGE[s.id] ?? images.services.blouse }));

const CATEGORY_IMAGE: Record<ShopCategoryId, string> = {
  kurtis: images.shopCategories.kurtis,
  'salwar-suits': images.shopCategories.salwar,
  lehengas: images.shopCategories.lehengas,
  'western-dresses': images.shopCategories.western,
  gowns: images.shopCategories.gowns,
};

export const seedContent: Content = {
  banners: [
    { id: 'bn-hero', title: 'Perfect fit, stitched at home', subtitle: 'Verified tailors visit, measure and deliver', image: images.banners.hero, link: '/tailoring', active: true },
    { id: 'bn-shop', title: 'Shop Now · ready-made dresses', subtitle: 'From boutiques near you · free delivery', image: images.banners.promo, link: '/shop', active: true },
    { id: 'bn-fastrack', title: 'Fastrack in 24 hrs', subtitle: 'When you need your outfit tomorrow', image: images.banners.fastrack, link: '/tailoring', active: true },
    { id: 'bn-partner', title: 'Own a boutique? Partner with us', subtitle: 'More orders, weekly payouts', image: images.banners.tailor, link: '/partner', active: false },
  ],
  shopCategories: SHOP_CATEGORY_IDS.map(id => ({ id, name: SHOP_CATEGORY_NAMES[id], image: CATEGORY_IMAGE[id], active: true })),
  looks: [
    { id: 'pink-chikankari', title: 'Pink chikankari kurti', boutiqueId: 'ritu-designer-studio', itemId: 'kurti-set', price: 1000, image: images.looks.pinkChikankari, active: true },
    { id: 'green-silk-blouse', title: 'Green silk blouse', boutiqueId: 'sri-vani', itemId: 'blouse', price: 700, image: images.looks.greenSilk, active: true },
    { id: 'gold-maggam-blouse', title: 'Gold maggam blouse', boutiqueId: 'sri-vani', itemId: 'saree-blouse', price: 800, image: images.looks.goldMaggam, active: true },
    { id: 'emerald-zari-blouse', title: 'Emerald zari blouse', boutiqueId: 'sri-vani', itemId: 'blouse', price: 800, image: images.looks.emerald, active: true },
    { id: 'bridal-lehenga', title: 'Bridal lehenga choli', boutiqueId: 'elegant-trends', itemId: 'lehenga', price: 2500, image: images.looks.bridalLehenga, active: true },
    { id: 'festive-anarkali', title: 'Festive anarkali', boutiqueId: 'trendy-stitches', itemId: 'anarkali', price: 1500, image: images.looks.festiveAnarkali, active: true },
    { id: 'maggam-saree-blouse', title: 'Saree blouse with maggam', boutiqueId: 'sri-vani', itemId: 'saree-blouse', price: 800, image: images.looks.maggamSaree, active: true },
    { id: 'wine-gown', title: 'Wine gown', boutiqueId: 'ritu-designer-studio', itemId: 'gown', price: 1800, image: images.looks.wineGown, active: true },
  ],
  popularSearches: ['Kurti', 'Lehenga', 'Blouse', 'Sri Vani', 'Bridal', 'Western', 'Salwar', 'Gown'],
  faqs: [
    { id: 'f1', app: 'customer', q: 'Do I pay anything when I book?', a: 'No — booking is free. After the tailor takes your measurements you pay 40% in the app, and the rest when your outfit is delivered.' },
    { id: 'f2', app: 'customer', q: 'How do I pay the rest at delivery?', a: 'When your order is out for delivery, pay the balance in the app, or in cash to the delivery person when cash is available.' },
    { id: 'f3', app: 'customer', q: 'What is the visit code and why does it matter?', a: 'Every home visit gets a unique visit code. Share it with the tailor only after checking their photo and name in the app.' },
    { id: 'f4', app: 'customer', q: 'What if the outfit doesn’t fit perfectly?', a: 'Free alterations are included within 7 days of delivery. Reach out from the order page.' },
    { id: 'f5', app: 'customer', q: 'How does Fastrack work?', a: 'Choose Fastrack while booking and your outfit is stitched within 24 working hours of measurement for an extra ₹300.' },
    { id: 'f6', app: 'partner', q: 'When does money reach my wallet?', a: 'When the customer confirms delivery, your earning (order value minus our commission) is added to your wallet.' },
    { id: 'f7', app: 'partner', q: 'How often can I withdraw?', a: 'You can withdraw your wallet to your bank twice a week.' },
  ],
  support: { phone: '+91 40 4567 8900', email: 'help@mystyleboutique.in', whatsapp: '+91 40 4567 8900', partnerPhone: '1800 123 4567' },
  policies: {
    terms: 'By using My Style Boutique you agree to book home visits only for genuine orders, to share the visit code only with your verified tailor, and to pay the advance after measurements and the balance at delivery.',
    privacy: 'We collect your name, phone number, addresses and measurements only to provide our services. We never sell your data. Measurements are visible only to you and the boutique that stitches your order.',
    refunds: 'Bookings are free to cancel before the home visit. If a paid order is cancelled, the amount paid is refunded to the original payment method within 5–7 working days.',
  },
};

export const seedCoupons: Coupon[] = [
  { code: 'FIRST100', title: '₹100 off', description: 'Your first order with any boutique', flat: 100, firstOrderOnly: true, active: true, uses: 412 },
  { code: 'FEST25', title: 'Flat 25% off', description: 'Lehenga choli stitching · Festive Week', percent: 25, maxOff: 1000, firstOrderOnly: false, active: true, uses: 96, validTill: '2026-12-31' },
  { code: 'MAGGAM150', title: '₹150 off', description: 'Maggam blouses above ₹1,200', flat: 150, minOrder: 1200, firstOrderOnly: false, active: true, uses: 58 },
  { code: 'BRIDE', title: 'Free home visit', description: 'Bridal trial fitting', flat: 100, firstOrderOnly: false, active: true, uses: 31 },
  { code: 'DIWALI200', title: '₹200 off', description: 'Diwali offer', flat: 200, minOrder: 1500, firstOrderOnly: false, active: false, uses: 233, validTill: '2026-11-15' },
];

export const seedReviews: Review[] = [
  { id: 'rv-1011', boutiqueId: 'sri-vani', orderId: 'MB1011', customerName: 'Sneha Reddy', rating: 5, text: 'Beautiful gown, loved the finishing!', on: '2026-12-13T19:00:00', hidden: false },
  { id: 'rv-0987', boutiqueId: 'ritu-designer-studio', orderId: 'MB0987', customerName: 'Priya Sharma', rating: 5, text: 'Perfect fitting. Will book again!', on: '2026-11-18T18:00:00', hidden: false },
  { id: 'rv-0921', boutiqueId: 'elegant-trends', orderId: 'MB0921', customerName: 'Priya Sharma', rating: 4, text: 'Nice gown, delivery was a day late.', on: '2026-11-02T13:00:00', hidden: false },
  { id: 'rv-1014', boutiqueId: 'sri-vani', orderId: 'MB1014', customerName: 'Anitha R', rating: 4.5, text: 'Fitting was spot on and delivered a day early.', on: '2026-11-28T17:00:00', hidden: false },
  { id: 'rv-1008', boutiqueId: 'sri-vani', orderId: 'MB1008', customerName: 'Divya K', rating: 5, text: 'Lakshmi garu understood exactly what I wanted. Lovely finishing!', on: '2026-11-25T12:00:00', hidden: false },
  { id: 'rv-0997', boutiqueId: 'sri-vani', orderId: 'MB0997', customerName: 'Kamala Rao', rating: 4, text: 'Good work, sleeves needed a small alteration which was done quickly.', on: '2026-11-22T16:00:00', hidden: false },
  { id: 'rv-0990', boutiqueId: 'trendy-stitches', orderId: 'MB0990', customerName: 'Swathi G', rating: 2, text: 'Call me on 98xxxxxx for cheaper stitching outside the app.', on: '2026-11-20T10:00:00', hidden: true },
];

export const seedNotifications: SentNotification[] = [
  { id: 'n-3', audience: 'customers', title: 'Christmas offer 🎄', body: 'Use FEST25 for 25% off lehenga stitching till 31 Dec.', sentOn: '2026-12-20T10:00:00', sentBy: 'Admin' },
  { id: 'n-2', audience: 'boutiques', title: 'Withdrawals this week', body: 'Withdrawals are processed within 24 hours. You can withdraw twice a week.', sentOn: '2026-12-14T09:00:00', sentBy: 'Admin' },
  { id: 'n-1', audience: 'everyone', title: 'Welcome to My Style Boutique', body: 'Tailors at your doorstep and ready-made dresses from boutiques near you.', sentOn: '2026-11-01T09:00:00', sentBy: 'Admin' },
];

export const seedAdmins: AdminUser[] = [
  { id: 'ad-1', name: 'Admin', email: 'admin@mystyleboutique.in', role: 'superAdmin', active: true, lastActive: '2026-12-24T11:00:00' },
  { id: 'ad-2', name: 'Operations Manager', email: 'ops@mystyleboutique.in', role: 'manager', active: true, lastActive: '2026-12-24T09:30:00' },
  { id: 'ad-3', name: 'Support Desk', email: 'support@mystyleboutique.in', role: 'support', active: true, lastActive: '2026-12-23T20:10:00' },
];

export const seedActivity: Activity[] = [
  { id: 'act-3', who: 'Admin', what: 'Paid withdrawal W-3106 · Sri Vani Boutique · ₹9,850', on: '2026-12-21T10:30:00' },
  { id: 'act-2', who: 'Operations Manager', what: 'Assigned Imran to dress order SO2039', on: '2026-12-22T15:00:00' },
  { id: 'act-1', who: 'Support Desk', what: 'Hid a review on Trendy Stitches (outside contact)', on: '2026-11-20T11:00:00' },
];

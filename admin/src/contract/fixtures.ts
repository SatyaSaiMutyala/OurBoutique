/* GENERATED from shared/contract — do not edit here. Run `node scripts/sync-contract.mjs`. */
/**
 * DEMO WORLD — the identity of every sample order, shared by all three apps.
 * An order id means the same customer, boutique, items and prices everywhere.
 *
 * Each app shows its own snapshot status (the designs show MB1024 at different moments:
 * partner app = new request, customer apps = out for delivery). Until the backend exists
 * the apps cannot share live state; every app's tests check its seed against this file.
 */
import type { OrderStatus } from './orderLifecycle';

export type FixtureItem = { name: string; person: string; price: number };

export type OrderFixture = {
  id: string;
  customer: string;
  boutiqueId: string;
  boutique: string;
  /** "Blouse × 2" */
  title: string;
  items: FixtureItem[];
  fastrack: boolean;
  visit: { date: string; time: string; code: string };
};

export const DEMO_CUSTOMER = { name: 'Priya Sharma', firstName: 'Priya', phone: '9876543210' } as const;
export const DEMO_PARTNER = { boutiqueId: 'sri-vani', boutique: 'Sri Vani Boutique', owner: 'Lakshmi Devi' } as const;

/** Priya's orders — identical in the customer web and the customer app. */
export const CUSTOMER_ORDERS: OrderFixture[] = [
  {
    id: 'MB1024',
    customer: 'Priya Sharma',
    boutiqueId: 'sri-vani',
    boutique: 'Sri Vani Boutique',
    title: 'Blouse × 2',
    items: [
      { name: 'Blouse', person: 'Priya', price: 700 },
      { name: 'Blouse', person: 'Amma', price: 700 },
    ],
    fastrack: false,
    visit: { date: 'Wed, 3 Dec', time: '4:00 PM', code: 'TV1024' },
  },
  {
    id: 'MB1039',
    customer: 'Priya Sharma',
    boutiqueId: 'trendy-stitches',
    boutique: 'Trendy Stitches',
    title: 'Anarkali',
    items: [{ name: 'Anarkali', person: 'Priya', price: 1500 }],
    fastrack: false,
    visit: { date: 'Mon, 8 Dec', time: '6:00 PM', code: 'TV1039' },
  },
  {
    id: 'MB1031',
    customer: 'Priya Sharma',
    boutiqueId: 'manju-fashion-hub',
    boutique: 'Manju Fashion Hub',
    title: 'Lehenga Choli',
    items: [{ name: 'Lehenga Choli', person: 'Priya', price: 2000 }],
    fastrack: false,
    visit: { date: 'Tue, 9 Dec', time: '6:00 PM', code: 'TV1031' },
  },
  {
    id: 'MB0987',
    customer: 'Priya Sharma',
    boutiqueId: 'ritu-designer-studio',
    boutique: 'Ritu Designer Studio',
    title: 'Kurthi Set',
    items: [{ name: 'Kurthi Set', person: 'Priya', price: 1000 }],
    fastrack: false,
    visit: { date: 'Fri, 14 Nov', time: '4:00 PM', code: 'TV0987' },
  },
  {
    id: 'MB0921',
    customer: 'Priya Sharma',
    boutiqueId: 'elegant-trends',
    boutique: 'Elegant Trends',
    title: 'Gown',
    items: [{ name: 'Gown', person: 'Priya', price: 1800 }],
    fastrack: false,
    visit: { date: 'Tue, 28 Oct', time: '6:00 PM', code: 'TV0921' },
  },
];

/** Status both customer apps show for Priya's orders (same account on web and app). */
export const CUSTOMER_SNAPSHOT: Record<string, OrderStatus> = {
  MB1024: 'outForDelivery',
  MB1039: 'awaitingPayment',
  MB1031: 'accepted',
  MB0987: 'delivered',
  MB0921: 'delivered',
};

/** Sri Vani Boutique's orders in the partner app (customer → id). Only MB1024 is Priya's. */
export const PARTNER_ORDERS: Record<string, { customer: string; status: OrderStatus }> = {
  MB1024: { customer: 'Priya Sharma', status: 'request' },
  MB1035: { customer: 'Anitha R', status: 'request' },
  MB1033: { customer: 'Sneha Reddy', status: 'awaitingPayment' },
  MB1032: { customer: 'Sneha Reddy', status: 'stitching' },
  MB1027: { customer: 'Kamala Rao', status: 'cutting' },
  MB1019: { customer: 'Anitha R', status: 'qualityCheck' },
  MB1028: { customer: 'Kamala Rao', status: 'ready' },
  MB1022: { customer: 'Divya K', status: 'ready' },
  MB1011: { customer: 'Sneha Reddy', status: 'delivered' },
};

/** Next order number a new booking gets (MB1045, TV1045). */
export const NEXT_ORDER_NUMBER = 1045;

export const findFixture = (id: string) => CUSTOMER_ORDERS.find(o => o.id === id);
export const fixtureStitching = (o: OrderFixture) => o.items.reduce((s, i) => s + i.price, 0);

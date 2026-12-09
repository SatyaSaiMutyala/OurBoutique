import type { IconName } from '../components/common';

export type ScratchCardReward = {
  id: string;
  /** Big value shown once revealed: "₹100", "FREE". */
  value: string;
  /** Caption under the value: "Off next order". */
  label: string;
  /** Rupee amount counted in "Total won" (0 for non-cash rewards). */
  amount: number;
  /** Order the card was earned on — shown on unscratched cards. */
  orderId: string;
  revealed: boolean;
};

/** Scratch cards in the order the design shows them (the 2nd one is still unscratched). */
export const scratchCards: ScratchCardReward[] = [
  { id: 'sc1', value: '₹100', label: 'Off next order', amount: 100, orderId: 'MB0987', revealed: true },
  { id: 'sc2', value: '₹50', label: 'Cashback', amount: 50, orderId: 'MB1024', revealed: false },
  { id: 'sc3', value: '₹25', label: 'Cashback', amount: 25, orderId: 'MB0921', revealed: true },
  { id: 'sc4', value: 'FREE', label: 'Home visit', amount: 0, orderId: 'MB0921', revealed: true },
];

export const referralOffer: { icon: IconName; title: string; subtitle: string; actionLabel: string } = {
  icon: 'send',
  title: 'Refer a friend, get ₹100',
  subtitle: 'They get ₹100 off too',
  actionLabel: 'Share',
};

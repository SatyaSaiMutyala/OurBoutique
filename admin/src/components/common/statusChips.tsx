import type { OrderStatus } from '../../contract';
import type { BoutiqueStatus, DressOrderStatus, DressStatus, KycStatus, WithdrawalStatus } from '../../types/models';
import { DRESS_STATUS_LABEL, ORDER_STATUS_LABEL } from '../../utils/orders';
import { StatusChip, type Tone } from './StatusChip';

const ORDER_TONE: Record<OrderStatus, Tone> = {
  request: 'amber',
  accepted: 'blue',
  awaitingPayment: 'plum',
  fabricCollected: 'violet',
  cutting: 'violet',
  stitching: 'violet',
  qualityCheck: 'violet',
  ready: 'violet',
  outForDelivery: 'orange',
  delivered: 'green',
  rejected: 'grey',
  cancelled: 'grey',
};
export const OrderStatusChip = ({ status }: { status: OrderStatus }) => <StatusChip label={ORDER_STATUS_LABEL[status]} tone={ORDER_TONE[status]} />;

const DRESS_ORDER_TONE: Record<DressOrderStatus, Tone> = { placed: 'amber', packed: 'blue', shipped: 'orange', delivered: 'green', cancelled: 'grey' };
export const DressOrderStatusChip = ({ status }: { status: DressOrderStatus }) => <StatusChip label={DRESS_STATUS_LABEL[status]} tone={DRESS_ORDER_TONE[status]} />;

const BOUTIQUE: Record<BoutiqueStatus, [string, Tone]> = {
  pending: ['Waiting approval', 'amber'],
  approved: ['Approved', 'green'],
  rejected: ['Rejected', 'grey'],
  blocked: ['Blocked', 'red'],
};
export const BoutiqueStatusChip = ({ status }: { status: BoutiqueStatus }) => <StatusChip label={BOUTIQUE[status][0]} tone={BOUTIQUE[status][1]} />;

const DRESS: Record<DressStatus, [string, Tone]> = {
  live: ['Live', 'green'],
  hidden: ['Hidden', 'grey'],
  pending: ['Waiting approval', 'amber'],
  rejected: ['Rejected', 'red'],
};
export const DressStatusChip = ({ status, stock }: { status: DressStatus; stock: number }) =>
  status === 'live' && stock === 0 ? <StatusChip label="Sold out" tone="orange" /> : <StatusChip label={DRESS[status][0]} tone={DRESS[status][1]} />;

const KYC: Record<KycStatus, [string, Tone]> = { verified: ['Verified', 'green'], pending: ['To check', 'amber'], rejected: ['Rejected', 'red'], missing: ['Not uploaded', 'grey'] };
export const KycChip = ({ status }: { status: KycStatus }) => <StatusChip label={KYC[status][0]} tone={KYC[status][1]} />;

const WITHDRAWAL: Record<WithdrawalStatus, [string, Tone]> = { requested: ['To pay', 'amber'], paid: ['Paid', 'green'], rejected: ['Rejected', 'red'] };
export const WithdrawalChip = ({ status }: { status: WithdrawalStatus }) => <StatusChip label={WITHDRAWAL[status][0]} tone={WITHDRAWAL[status][1]} />;

export const ActiveChip = ({ active, on = 'Active', off = 'Off' }: { active: boolean; on?: string; off?: string }) => (
  <StatusChip label={active ? on : off} tone={active ? 'green' : 'grey'} />
);

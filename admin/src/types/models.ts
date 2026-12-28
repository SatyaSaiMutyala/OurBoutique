/**
 * Admin data model. Static phase: seeded in src/data, kept in the Redux store.
 * Every shape mirrors what the backend API will return later.
 */
import type {
  AdminAccess,
  BalanceMethod,
  OrderMeasurements,
  OrderStatus,
  PlatformSettings,
  RateCard,
  ServiceDef,
} from '../contract';

export type AccountStatus = 'active' | 'blocked';

export type Address = { id: string; label: 'Home' | 'Work' | 'Other'; line: string; area: string; city: string; pincode: string };

export type Customer = {
  id: string;
  name: string;
  phone: string;
  email?: string;
  area: string;
  city: string;
  avatar?: string;
  joinedOn: string;
  status: AccountStatus;
  referralCode: string;
  rewardsBalance: number;
  addresses: Address[];
};

/** pending = signed up, waiting for admin approval. */
export type BoutiqueStatus = 'pending' | 'approved' | 'rejected' | 'blocked';

export type KycStatus = 'verified' | 'pending' | 'rejected' | 'missing';
export type KycDoc = { id: string; title: string; status: KycStatus };

export type Boutique = {
  id: string;
  name: string;
  owner: string;
  phone: string;
  email?: string;
  area: string;
  address: string;
  since: number;
  image: string;
  ownerAvatar?: string;
  joinedOn: string;
  status: BoutiqueStatus;
  /** Accepting new orders (the partner's Home switch). */
  online: boolean;
  rating: number;
  reviews: number;
  ordersDone: number;
  /** % added on top of this boutique's dress prices. */
  dressCommissionPct: number;
  rateCard: RateCard;
  bank: { name: string; account: string; ifsc: string };
  kyc: KycDoc[];
  galleryCount: number;
  wallet: number;
  /** Withdrawals made in the current week. */
  withdrawalsThisWeek: number;
  rejectReason?: string;
};

export type OrderItem = { itemId: string; name: string; person: string; designId?: string; designName?: string; price: number };

export type BalancePayment = { method: BalanceMethod; paidOn?: string };

export type TailoringOrder = {
  id: string;
  customerId: string;
  customerName: string;
  boutiqueId: string;
  items: OrderItem[];
  fastrack: boolean;
  coupon?: { code: string; amount: number };
  status: OrderStatus;
  createdOn: string;
  visit: { date: string; time: string; code: string; address: string };
  measurements?: OrderMeasurements;
  /** Paid after measurements. */
  advancePaidOn?: string;
  advanceMethod?: string;
  /** How the balance is paid at delivery, once the customer chose. */
  balance?: BalancePayment;
  deliveredOn?: string;
  deliveryAgentId?: string;
  rating?: number;
  cancelReason?: string;
  refunded?: number;
};

export type DeliveryAgent = { id: string; name: string; phone: string; area: string; vehicle: string; active: boolean };

export type AdminRole = 'superAdmin' | 'manager' | 'support';
/** `access`: what they have now, per module; `customAccess`: set by hand (differs from the role's template). */
export type AdminUser = { id: string; name: string; email: string; role: AdminRole; active: boolean; lastActive: string; access: AdminAccess; customAccess: boolean };

export type Rewards = { referralReward: number; scratchMin: number; scratchMax: number };

export type Settings = PlatformSettings & Rewards;

export type ServiceEntry = ServiceDef & { image: string };

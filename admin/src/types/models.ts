/**
 * Admin data model. Static phase: seeded in src/data, kept in the Redux store.
 * Every shape mirrors what the backend API will return later.
 */
import type {
  BalanceMethod,
  OrderMeasurements,
  OrderStatus,
  PlatformSettings,
  RateCard,
  ServiceDef,
  ShopCategoryId,
  Size,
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

export type DressStatus = 'live' | 'hidden' | 'pending' | 'rejected';

export type Dress = {
  id: string;
  name: string;
  boutiqueId: string;
  categoryId: ShopCategoryId;
  vendorPrice: number;
  mrp: number;
  stock: number;
  sizes: Size[];
  fabric: string;
  description: string;
  photo: string;
  status: DressStatus;
  addedOn: string;
};

export type DressOrderStatus = 'placed' | 'packed' | 'shipped' | 'delivered' | 'cancelled';

export type DressOrderLine = {
  dressId: string;
  name: string;
  boutiqueId: string;
  size: Size;
  qty: number;
  /** Customer price per piece. */
  price: number;
  /** Boutique's price per piece. */
  vendorPrice: number;
};

export type DressOrder = {
  id: string;
  customerId: string;
  customerName: string;
  address: string;
  lines: DressOrderLine[];
  paidWith: string;
  placedOn: string;
  status: DressOrderStatus;
  agentId?: string;
  deliveredOn?: string;
  refunded?: number;
};

export type DeliveryAgent = { id: string; name: string; phone: string; area: string; vehicle: string; active: boolean };

export type PaymentKind = 'advance' | 'balance' | 'dress' | 'refund';
export type Payment = {
  id: string;
  orderId: string;
  customerName: string;
  kind: PaymentKind;
  method: string;
  amount: number;
  on: string;
  /** Cash is collected by the boutique / delivery partner, not by us. */
  cash: boolean;
};

export type WithdrawalStatus = 'requested' | 'paid' | 'rejected';
export type Withdrawal = { id: string; boutiqueId: string; amount: number; requestedOn: string; status: WithdrawalStatus; reference?: string };

export type Coupon = {
  code: string;
  title: string;
  description: string;
  flat?: number;
  percent?: number;
  maxOff?: number;
  minOrder?: number;
  firstOrderOnly: boolean;
  active: boolean;
  uses: number;
  validTill?: string;
};

export type Banner = { id: string; title: string; subtitle: string; image: string; link: string; active: boolean };
export type ShopCategory = { id: ShopCategoryId; name: string; image: string; active: boolean };
export type Look = { id: string; title: string; boutiqueId: string; itemId: string; price: number; image: string; active: boolean };
export type Faq = { id: string; app: 'customer' | 'partner'; q: string; a: string };

export type Content = {
  banners: Banner[];
  shopCategories: ShopCategory[];
  looks: Look[];
  popularSearches: string[];
  faqs: Faq[];
  support: { phone: string; email: string; whatsapp: string; partnerPhone: string };
  policies: { terms: string; privacy: string; refunds: string };
};

export type Review = {
  id: string;
  boutiqueId: string;
  orderId: string;
  customerName: string;
  rating: number;
  text: string;
  on: string;
  hidden: boolean;
};

export type Audience = 'customers' | 'boutiques' | 'everyone';
export type SentNotification = { id: string; audience: Audience; title: string; body: string; sentOn: string; sentBy: string };

export type AdminRole = 'superAdmin' | 'manager' | 'support';
export type AdminUser = { id: string; name: string; email: string; role: AdminRole; active: boolean; lastActive: string };
export type Activity = { id: string; who: string; what: string; on: string };

export type Rewards = { referralReward: number; scratchMin: number; scratchMax: number };

export type Settings = PlatformSettings & Rewards;

export type ServiceEntry = ServiceDef & { image: string };

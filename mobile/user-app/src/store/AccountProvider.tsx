import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { currentUser, savedAddresses, userEmail, visitAddressOf } from '../data/user';
import { paymentMethods, upiMethod, type PaymentMethod } from '../data/payments';
import { scratchCards as seedScratchCards, type ScratchCardReward } from '../data/rewards';
import type { Address } from '../types/models';

export type Profile = { name: string; phone: string; email: string };

/** Boutiques saved with the heart on the boutique page (demo starts with two). */
const SEED_SAVED_BOUTIQUES = ['sri-vani', 'manju-fashion-hub'];

/** Reward a rated order unlocks (unscratched until the customer scratches it on Rewards). */
const RATING_REWARD = { value: '₹75', label: 'Cashback', amount: 75 } as const;

type AccountContextValue = {
  profile: Profile;
  updateProfile: (patch: Partial<Profile>) => void;
  addresses: Address[];
  /** Address the tailor visits for new bookings. */
  selectedAddress: Address;
  /** "Flat 402, Pearl Plaza, Road No. 36, Jubilee Hills" for the selected address. */
  visitAddress: string;
  selectAddress: (id: string) => void;
  /** Adds (no id) or updates an address; returns its id. `select` makes it the visit address (default true). */
  saveAddress: (address: Omit<Address, 'id'> & { id?: string }, select?: boolean) => string;
  /** The selected address cannot be deleted. */
  deleteAddress: (id: string) => void;
  savedBoutiqueIds: string[];
  isSaved: (boutiqueId: string) => boolean;
  /** Toggles the heart; returns true when the boutique is now saved. */
  toggleSavedBoutique: (boutiqueId: string) => boolean;
  scratchCards: ScratchCardReward[];
  revealScratchCard: (id: string) => ScratchCardReward | undefined;
  /** A rated order unlocks one scratch card (once per order). */
  addScratchCard: (orderId: string) => void;
  /** Account → Payment methods. */
  savedMethods: PaymentMethod[];
  addUpi: (upiId: string) => void;
  removeMethod: (id: string) => void;
  notificationsOn: boolean;
  toggleNotifications: () => boolean;
  /** Logout clears the session-only edits back to the demo account. */
  resetAccount: () => void;
};

/** Net banking needs nothing saved. */
const SEED_METHODS = paymentMethods.filter(m => m.id !== 'netbanking');

const AccountContext = createContext<AccountContextValue | null>(null);

const seedProfile = (): Profile => ({ name: currentUser.name, phone: currentUser.phone, email: userEmail });

/** Customer profile, addresses, saved boutiques, rewards and preferences (UI-only phase — in memory). */
export function AccountProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile>(seedProfile);
  const [addresses, setAddresses] = useState<Address[]>(savedAddresses);
  const [selectedId, setSelectedId] = useState(savedAddresses[0].id);
  const [savedBoutiqueIds, setSavedBoutiqueIds] = useState<string[]>(SEED_SAVED_BOUTIQUES);
  const [scratchCards, setScratchCards] = useState<ScratchCardReward[]>(seedScratchCards);
  const [savedMethods, setSavedMethods] = useState<PaymentMethod[]>(SEED_METHODS);
  const [notificationsOn, setNotificationsOn] = useState(true);

  const updateProfile = useCallback((patch: Partial<Profile>) => setProfile(prev => ({ ...prev, ...patch })), []);

  const saveAddress = useCallback((address: Omit<Address, 'id'> & { id?: string }, select = true) => {
    const id = address.id ?? `a${Date.now()}`;
    const next: Address = { ...address, id };
    setAddresses(prev => (prev.some(a => a.id === id) ? prev.map(a => (a.id === id ? next : a)) : [...prev, next]));
    if (select) setSelectedId(id);
    return id;
  }, []);

  const deleteAddress = useCallback(
    (id: string) => {
      if (id !== selectedId) setAddresses(prev => prev.filter(a => a.id !== id));
    },
    [selectedId],
  );

  const addUpi = useCallback((upiId: string) => setSavedMethods(prev => [...prev, upiMethod(upiId)]), []);
  const removeMethod = useCallback((id: string) => setSavedMethods(prev => prev.filter(m => m.id !== id)), []);

  const isSaved = useCallback((boutiqueId: string) => savedBoutiqueIds.includes(boutiqueId), [savedBoutiqueIds]);

  const toggleSavedBoutique = useCallback(
    (boutiqueId: string) => {
      const nowSaved = !savedBoutiqueIds.includes(boutiqueId);
      setSavedBoutiqueIds(prev => (nowSaved ? [...prev, boutiqueId] : prev.filter(id => id !== boutiqueId)));
      return nowSaved;
    },
    [savedBoutiqueIds],
  );

  const revealScratchCard = useCallback(
    (id: string) => {
      const card = scratchCards.find(c => c.id === id);
      setScratchCards(prev => prev.map(c => (c.id === id ? { ...c, revealed: true } : c)));
      return card;
    },
    [scratchCards],
  );

  const addScratchCard = useCallback(
    (orderId: string) =>
      setScratchCards(prev =>
        prev.some(c => c.orderId === orderId && c.id === `rate-${orderId}`)
          ? prev
          : [{ id: `rate-${orderId}`, ...RATING_REWARD, orderId, revealed: false }, ...prev],
      ),
    [],
  );

  const toggleNotifications = useCallback(() => {
    const next = !notificationsOn;
    setNotificationsOn(next);
    return next;
  }, [notificationsOn]);

  const resetAccount = useCallback(() => {
    setProfile(seedProfile());
    setAddresses(savedAddresses);
    setSelectedId(savedAddresses[0].id);
    setSavedMethods(SEED_METHODS);
  }, []);

  const selectedAddress = addresses.find(a => a.id === selectedId) ?? addresses[0];

  const value = useMemo(
    () => ({
      profile,
      updateProfile,
      addresses,
      selectedAddress,
      visitAddress: visitAddressOf(selectedAddress),
      selectAddress: setSelectedId,
      saveAddress,
      deleteAddress,
      savedBoutiqueIds,
      isSaved,
      toggleSavedBoutique,
      scratchCards,
      revealScratchCard,
      addScratchCard,
      savedMethods,
      addUpi,
      removeMethod,
      notificationsOn,
      toggleNotifications,
      resetAccount,
    }),
    [
      profile,
      updateProfile,
      addresses,
      selectedAddress,
      saveAddress,
      deleteAddress,
      savedBoutiqueIds,
      isSaved,
      toggleSavedBoutique,
      scratchCards,
      revealScratchCard,
      addScratchCard,
      savedMethods,
      addUpi,
      removeMethod,
      notificationsOn,
      toggleNotifications,
      resetAccount,
    ],
  );

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}

export function useAccount(): AccountContextValue {
  const ctx = useContext(AccountContext);
  if (!ctx) throw new Error('useAccount must be used inside <AccountProvider>');
  return ctx;
}

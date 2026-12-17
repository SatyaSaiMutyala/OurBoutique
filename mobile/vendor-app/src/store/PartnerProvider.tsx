import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { extraCharges, servicePrices, type ServicePrice } from '../data/onboarding';

type PartnerContextValue = {
  /** Stitching services & prices customers see (edited on "Services & prices"). */
  services: ServicePrice[];
  saveServices: (services: ServicePrice[]) => void;
  /** "5 styles · 3 extras" for the Store menu. */
  servicesSummary: string;
  /** Online = accepting new orders (Home switch). */
  online: boolean;
  setOnline: (online: boolean) => void;
};

const PartnerContext = createContext<PartnerContextValue | null>(null);

/**
 * In-memory partner profile settings (UI-only phase) so edits made in one screen show
 * everywhere (Home, Store, onboarding). Swap for API calls when the backend lands.
 */
export function PartnerProvider({ children }: { children: ReactNode }) {
  const [services, setServices] = useState<ServicePrice[]>(servicePrices);
  const [online, setOnline] = useState(true);

  const value = useMemo(() => {
    const enabled = services.filter(s => s.enabled).length;
    return {
      services,
      saveServices: setServices,
      servicesSummary: `${enabled} ${enabled === 1 ? 'style' : 'styles'} · ${extraCharges.length} extras`,
      online,
      setOnline,
    };
  }, [services, online]);

  return <PartnerContext.Provider value={value}>{children}</PartnerContext.Provider>;
}

export function usePartner(): PartnerContextValue {
  const ctx = useContext(PartnerContext);
  if (!ctx) throw new Error('usePartner must be used inside <PartnerProvider>');
  return ctx;
}

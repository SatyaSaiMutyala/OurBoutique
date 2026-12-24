import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { galleryPhotos, type GalleryPhoto } from '../data/store';
import { designCharges as designChargesSeed, servicePrices, type DesignCharge, type ServicePrice } from '../data/onboarding';

type PartnerContextValue = {
  /** Stitching services & prices customers see (edited on "Services & prices"). */
  services: ServicePrice[];
  /** Extra charge per service and design level (Medium, Heavy…). */
  designCharges: DesignCharge[];
  saveServices: (services: ServicePrice[], designCharges: DesignCharge[]) => void;
  /** "9 items · 10 design charges" for the Store menu. */
  servicesSummary: string;
  /** Shop photos customers see, newest first. */
  gallery: GalleryPhoto[];
  addGalleryPhotos: (uris: string[]) => void;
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
  const [designCharges, setDesignCharges] = useState<DesignCharge[]>(designChargesSeed);
  const [gallery, setGallery] = useState<GalleryPhoto[]>(galleryPhotos);
  const [online, setOnline] = useState(true);

  const value = useMemo(() => {
    const enabled = services.filter(s => s.enabled).length;
    const charged = designCharges.filter(d => d.kind === 'extra').length;
    return {
      services,
      designCharges,
      saveServices: (nextServices: ServicePrice[], nextCharges: DesignCharge[]) => {
        setServices(nextServices);
        setDesignCharges(nextCharges);
      },
      servicesSummary: `${enabled} ${enabled === 1 ? 'item' : 'items'} · ${charged} design charges`,
      gallery,
      addGalleryPhotos: (uris: string[]) =>
        setGallery(prev => [...uris.map((uri, i) => ({ id: `new-${prev.length + i}`, source: { uri }, caption: 'New photo' })), ...prev]),
      online,
      setOnline,
    };
  }, [services, designCharges, gallery, online]);

  return <PartnerContext.Provider value={value}>{children}</PartnerContext.Provider>;
}

export function usePartner(): PartnerContextValue {
  const ctx = useContext(PartnerContext);
  if (!ctx) throw new Error('usePartner must be used inside <PartnerProvider>');
  return ctx;
}

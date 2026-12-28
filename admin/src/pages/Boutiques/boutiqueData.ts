import { useCallback } from 'react';
import type { ApiBoutique } from '../../api';
import { rateCardOf } from '../../contract';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { addBoutique, updateBoutique } from '../../store/slices/boutiques';
import type { Boutique } from '../../types/models';
import { photoSrc } from '../../utils/photos';
import type { BankAccount } from '../../contract';
import type { BoutiqueFields } from './BoutiqueFormDialog';

/** The form's bank fields when there's no account. */
export const NO_BANK: BankAccount = { holder: '', name: '', account: '', ifsc: '' };

/**
 * KYC is still sample data (uploads come later). It is kept per boutique id in the store, so the real
 * boutiques from the API show it.
 */
export function useSampleBoutique() {
  const samples = useAppSelector(s => s.boutiques);
  return useCallback((id: string): Pick<Boutique, 'kyc'> => samples.find(b => b.id === id) ?? { kyc: NEW_KYC }, [samples]);
}

const NEW_KYC: Boutique['kyc'] = [
  { id: 'aadhaar-front', title: 'Aadhaar card (front)', status: 'missing' },
  { id: 'aadhaar-back', title: 'Aadhaar card (back)', status: 'missing' },
  { id: 'shop-front', title: 'Shop front photo', status: 'missing' },
  { id: 'shop-inside', title: 'Inside shop photo', status: 'missing' },
  { id: 'gst', title: 'GST certificate (optional)', status: 'missing' },
];

/** Keeps the sample copy (KYC, dress sales) in step with a boutique saved through the API. */
export function useKeepSample() {
  const dispatch = useAppDispatch();
  const samples = useAppSelector(s => s.boutiques);
  return useCallback(
    (b: ApiBoutique) => {
      const patch = { name: b.name, owner: b.ownerName, phone: b.phone, area: b.area, address: b.address };
      if (samples.some(s => s.id === b.id)) {
        dispatch(updateBoutique({ id: b.id, patch }));
        return;
      }
      dispatch(
        addBoutique({
          ...patch,
          id: b.id,
          email: b.email ?? undefined,
          since: b.since ?? new Date().getFullYear(),
          image: photoSrc(b.image) ?? '',
          joinedOn: b.joinedOn,
          status: b.status,
          online: b.online,
          rating: b.rating,
          reviews: b.reviewsCount,
          ordersDone: b.ordersDone,
          dressCommissionPct: b.dressCommissionPct ?? 0,
          rateCard: rateCardOf(b.id),
          bank: { name: '', account: '', ifsc: '' },
          kyc: NEW_KYC,
          galleryCount: b.gallery.length,
          wallet: 0,
          withdrawalsThisWeek: 0,
        }),
      );
    },
    [dispatch, samples],
  );
}

/** The form's fields → the API body (empty values clear). */
export const boutiqueBody = (f: BoutiqueFields) => ({
  name: f.name,
  ownerName: f.owner,
  phone: f.phone,
  email: f.email ?? '',
  area: f.area.trim(),
  address: f.address.trim(),
  since: f.since || null,
  dressCommissionPct: f.dressCommissionPct,
  // All bank fields empty: no account (an existing one is removed).
  bank: f.bank.account ? { holder: f.bank.holder.trim(), name: f.bank.name.trim(), account: f.bank.account, ifsc: f.bank.ifsc } : null,
});

export const fieldsOf = (b: ApiBoutique, defaultPct: number): BoutiqueFields => ({
  name: b.name,
  owner: b.ownerName,
  phone: b.phone,
  email: b.email ?? undefined,
  area: b.area,
  address: b.address,
  since: b.since ?? new Date().getFullYear(),
  dressCommissionPct: b.dressCommissionPct ?? defaultPct,
  bank: b.bank ?? NO_BANK,
});

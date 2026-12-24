import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { seedBoutiques } from '../../data/people';
import type { Boutique, BoutiqueStatus, KycStatus } from '../../types/models';

const find = (s: Boutique[], id: string) => s.find(b => b.id === id);

const boutiques = createSlice({
  name: 'boutiques',
  initialState: seedBoutiques,
  reducers: {
    addBoutique: (s, a: PayloadAction<Boutique>) => {
      s.unshift(a.payload);
    },
    updateBoutique: (s, a: PayloadAction<{ id: string; patch: Partial<Boutique> }>) => {
      const b = find(s, a.payload.id);
      if (b) Object.assign(b, a.payload.patch);
    },
    setBoutiqueStatus: (s, a: PayloadAction<{ id: string; status: BoutiqueStatus; reason?: string }>) => {
      const b = find(s, a.payload.id);
      if (!b) return;
      b.status = a.payload.status;
      b.rejectReason = a.payload.status === 'rejected' ? a.payload.reason : undefined;
      if (a.payload.status !== 'approved') b.online = false;
    },
    setKycStatus: (s, a: PayloadAction<{ id: string; docId: string; status: KycStatus }>) => {
      const doc = find(s, a.payload.id)?.kyc.find(d => d.id === a.payload.docId);
      if (doc) doc.status = a.payload.status;
    },
    setItemPrice: (s, a: PayloadAction<{ id: string; itemId: string; price: number | null }>) => {
      const b = find(s, a.payload.id);
      if (!b) return;
      const prices = { ...b.rateCard.prices };
      if (a.payload.price === null) delete prices[a.payload.itemId];
      else prices[a.payload.itemId] = a.payload.price;
      b.rateCard = { ...b.rateCard, prices };
    },
    setDesignCharge: (s, a: PayloadAction<{ id: string; serviceId: string; levelId: string; amount: number }>) => {
      const b = find(s, a.payload.id);
      if (!b) return;
      const { serviceId, levelId, amount } = a.payload;
      b.rateCard = {
        ...b.rateCard,
        designCharges: { ...b.rateCard.designCharges, [serviceId]: { ...b.rateCard.designCharges[serviceId], [levelId]: amount } },
      };
    },
    /** + credit (delivered order) / − debit (withdrawal). */
    adjustWallet: (s, a: PayloadAction<{ id: string; amount: number; withdrawal?: boolean }>) => {
      const b = find(s, a.payload.id);
      if (!b) return;
      b.wallet += a.payload.amount;
      if (a.payload.withdrawal) b.withdrawalsThisWeek += 1;
    },
  },
});

export const { addBoutique, updateBoutique, setBoutiqueStatus, setKycStatus, setItemPrice, setDesignCharge, adjustWallet } = boutiques.actions;
export default boutiques.reducer;

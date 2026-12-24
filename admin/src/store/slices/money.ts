import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { seedPayments, seedWithdrawals } from '../../data/money';
import type { Payment, Withdrawal } from '../../types/models';

const money = createSlice({
  name: 'money',
  initialState: { payments: seedPayments, withdrawals: seedWithdrawals },
  reducers: {
    addPayment: (s, a: PayloadAction<Payment>) => {
      s.payments.unshift(a.payload);
    },
    payWithdrawal: (s, a: PayloadAction<{ id: string; reference: string }>) => {
      const w = s.withdrawals.find(x => x.id === a.payload.id);
      if (w) Object.assign(w, { status: 'paid', reference: a.payload.reference });
    },
    rejectWithdrawal: (s, a: PayloadAction<{ id: string; reason: string }>) => {
      const w = s.withdrawals.find(x => x.id === a.payload.id);
      if (w) Object.assign(w, { status: 'rejected', reference: a.payload.reason });
    },
    addWithdrawal: (s, a: PayloadAction<Withdrawal>) => {
      s.withdrawals.unshift(a.payload);
    },
  },
});

export const { addPayment, payWithdrawal, rejectWithdrawal, addWithdrawal } = money.actions;
export default money.reducer;

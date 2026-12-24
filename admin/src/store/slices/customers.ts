import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { seedCustomers } from '../../data/people';
import type { AccountStatus, Customer } from '../../types/models';

const customers = createSlice({
  name: 'customers',
  initialState: seedCustomers,
  reducers: {
    addCustomer: (s, a: PayloadAction<Customer>) => {
      s.unshift(a.payload);
    },
    updateCustomer: (s, a: PayloadAction<{ id: string; patch: Partial<Customer> }>) => {
      const c = s.find(x => x.id === a.payload.id);
      if (c) Object.assign(c, a.payload.patch);
    },
    setCustomerStatus: (s, a: PayloadAction<{ id: string; status: AccountStatus }>) => {
      const c = s.find(x => x.id === a.payload.id);
      if (c) c.status = a.payload.status;
    },
    adjustRewards: (s, a: PayloadAction<{ id: string; amount: number }>) => {
      const c = s.find(x => x.id === a.payload.id);
      if (c) c.rewardsBalance = Math.max(0, c.rewardsBalance + a.payload.amount);
    },
  },
});

export const { addCustomer, updateCustomer, setCustomerStatus, adjustRewards } = customers.actions;
export default customers.reducer;

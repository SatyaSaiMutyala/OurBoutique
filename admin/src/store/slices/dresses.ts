import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { seedDresses, seedDressOrders } from '../../data/dresses';
import type { Dress, DressOrder, DressOrderStatus, DressStatus } from '../../types/models';

const dresses = createSlice({
  name: 'dresses',
  initialState: { items: seedDresses, orders: seedDressOrders },
  reducers: {
    updateDress: (s, a: PayloadAction<{ id: string; patch: Partial<Dress> }>) => {
      const d = s.items.find(x => x.id === a.payload.id);
      if (d) Object.assign(d, a.payload.patch);
    },
    setDressStatus: (s, a: PayloadAction<{ id: string; status: DressStatus }>) => {
      const d = s.items.find(x => x.id === a.payload.id);
      if (d) d.status = a.payload.status;
    },
    removeDress: (s, a: PayloadAction<string>) => {
      s.items = s.items.filter(x => x.id !== a.payload);
    },
    restock: (s, a: PayloadAction<{ id: string; qty: number }>) => {
      const d = s.items.find(x => x.id === a.payload.id);
      if (d) d.stock += a.payload.qty;
    },
    setDressOrderStatus: (s, a: PayloadAction<{ id: string; status: DressOrderStatus; patch?: Partial<DressOrder> }>) => {
      const o = s.orders.find(x => x.id === a.payload.id);
      if (o) Object.assign(o, a.payload.patch, { status: a.payload.status });
    },
    assignDressAgent: (s, a: PayloadAction<{ id: string; agentId: string }>) => {
      const o = s.orders.find(x => x.id === a.payload.id);
      if (o) o.agentId = a.payload.agentId;
    },
  },
});

export const { updateDress, setDressStatus, removeDress, restock, setDressOrderStatus, assignDressAgent } = dresses.actions;
export default dresses.reducer;

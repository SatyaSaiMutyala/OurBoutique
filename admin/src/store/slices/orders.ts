import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { OrderStatus } from '../../contract';
import { seedOrders } from '../../data/orders';
import type { BalancePayment, TailoringOrder } from '../../types/models';

const find = (s: TailoringOrder[], id: string) => s.find(o => o.id === id);

const orders = createSlice({
  name: 'orders',
  initialState: seedOrders,
  reducers: {
    setOrderStatus: (s, a: PayloadAction<{ id: string; status: OrderStatus; patch?: Partial<TailoringOrder> }>) => {
      const o = find(s, a.payload.id);
      if (o) Object.assign(o, a.payload.patch, { status: a.payload.status });
    },
    setBalance: (s, a: PayloadAction<{ id: string; balance: BalancePayment }>) => {
      const o = find(s, a.payload.id);
      if (o) o.balance = a.payload.balance;
    },
    assignOrderAgent: (s, a: PayloadAction<{ id: string; agentId: string }>) => {
      const o = find(s, a.payload.id);
      if (o) o.deliveryAgentId = a.payload.agentId;
    },
    rescheduleVisit: (s, a: PayloadAction<{ id: string; date: string; time: string }>) => {
      const o = find(s, a.payload.id);
      if (o) o.visit = { ...o.visit, date: a.payload.date, time: a.payload.time };
    },
  },
});

export const { setOrderStatus, setBalance, assignOrderAgent, rescheduleVisit } = orders.actions;
export default orders.reducer;

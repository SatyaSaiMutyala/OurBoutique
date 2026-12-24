import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { seedAgents } from '../../data/people';
import type { DeliveryAgent } from '../../types/models';

const agents = createSlice({
  name: 'agents',
  initialState: seedAgents,
  reducers: {
    saveAgent: (s, a: PayloadAction<DeliveryAgent>) => {
      const i = s.findIndex(x => x.id === a.payload.id);
      if (i >= 0) s[i] = a.payload;
      else s.unshift(a.payload);
    },
    toggleAgent: (s, a: PayloadAction<string>) => {
      const x = s.find(g => g.id === a.payload);
      if (x) x.active = !x.active;
    },
  },
});

export const { saveAgent, toggleAgent } = agents.actions;
export default agents.reducer;

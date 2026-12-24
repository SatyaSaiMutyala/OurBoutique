import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { seedServices } from '../../data/content';
import type { DesignLevel, SubService } from '../../contract';
import type { ServiceEntry } from '../../types/models';

const find = (s: ServiceEntry[], id: string) => s.find(x => x.id === id);

const services = createSlice({
  name: 'services',
  initialState: seedServices,
  reducers: {
    addService: (s, a: PayloadAction<ServiceEntry>) => {
      s.push(a.payload);
    },
    updateService: (s, a: PayloadAction<{ id: string; patch: Partial<Pick<ServiceEntry, 'name' | 'active' | 'image'>> }>) => {
      const x = find(s, a.payload.id);
      if (x) Object.assign(x, a.payload.patch);
    },
    removeService: (s, a: PayloadAction<string>) => s.filter(x => x.id !== a.payload),
    moveService: (s, a: PayloadAction<{ id: string; by: -1 | 1 }>) => {
      const i = s.findIndex(x => x.id === a.payload.id);
      const j = i + a.payload.by;
      if (i < 0 || j < 0 || j >= s.length) return;
      [s[i], s[j]] = [s[j]!, s[i]!];
    },
    addSubService: (s, a: PayloadAction<{ serviceId: string; sub: SubService }>) => {
      find(s, a.payload.serviceId)?.subServices.push(a.payload.sub);
    },
    updateSubService: (s, a: PayloadAction<{ serviceId: string; subId: string; name: string }>) => {
      const sub = find(s, a.payload.serviceId)?.subServices.find(x => x.id === a.payload.subId);
      if (sub) sub.name = a.payload.name;
    },
    removeSubService: (s, a: PayloadAction<{ serviceId: string; subId: string }>) => {
      const x = find(s, a.payload.serviceId);
      if (x) x.subServices = x.subServices.filter(sub => sub.id !== a.payload.subId);
    },
    addDesignLevel: (s, a: PayloadAction<{ serviceId: string; level: DesignLevel }>) => {
      find(s, a.payload.serviceId)?.designLevels.push(a.payload.level);
    },
    updateDesignLevel: (s, a: PayloadAction<{ serviceId: string; level: DesignLevel }>) => {
      const x = find(s, a.payload.serviceId);
      if (x) x.designLevels = x.designLevels.map(l => (l.id === a.payload.level.id ? a.payload.level : l));
    },
    removeDesignLevel: (s, a: PayloadAction<{ serviceId: string; levelId: string }>) => {
      const x = find(s, a.payload.serviceId);
      if (x) x.designLevels = x.designLevels.filter(l => l.id !== a.payload.levelId);
    },
  },
});

export const {
  addService,
  updateService,
  removeService,
  moveService,
  addSubService,
  updateSubService,
  removeSubService,
  addDesignLevel,
  updateDesignLevel,
  removeDesignLevel,
} = services.actions;
export default services.reducer;

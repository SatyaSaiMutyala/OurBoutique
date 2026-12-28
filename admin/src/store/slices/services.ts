import { createSlice } from '@reduxjs/toolkit';
import { api, type ApiService } from '../../api';
import { seedServices, serviceImage } from '../../data/content';
import type { ServiceEntry } from '../../types/models';

/**
 * Services, types and design levels — every page reads them from here. Filled from the API when the
 * panel opens; each change on Services & designs puts the server's saved service back in its place.
 */
const entry = (s: ApiService): ServiceEntry => ({ ...s, image: s.image || serviceImage(s.id) });

const services = createSlice({
  name: 'services',
  initialState: seedServices,
  reducers: {},
  extraReducers: b => {
    b.addMatcher(api.endpoints.getServices.matchFulfilled, (_s, a) => a.payload.map(entry));
    b.addMatcher(api.endpoints.reorderServices.matchFulfilled, (_s, a) => a.payload.map(entry));
    b.addMatcher(api.endpoints.deleteService.matchFulfilled, (s, a) => s.filter(x => x.id !== a.payload.id));
    b.addMatcher(
      (action): action is { type: string; payload: ApiService } =>
        [api.endpoints.addService, api.endpoints.updateService, api.endpoints.addType, api.endpoints.renameType, api.endpoints.removeType, api.endpoints.addLevel, api.endpoints.updateLevel, api.endpoints.removeLevel].some(e => e.matchFulfilled(action)),
      (s, a) => {
        const next = entry(a.payload);
        const i = s.findIndex(x => x.id === next.id);
        if (i >= 0) s[i] = next;
        else s.push(next);
      },
    );
  },
});

export default services.reducer;

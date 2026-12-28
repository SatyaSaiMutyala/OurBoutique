import { createSlice } from '@reduxjs/toolkit';
import { api } from '../../api';
import { APP_SETTINGS } from '../../contract';
import type { Settings } from '../../types/models';

/**
 * The platform settings every page reads (prices, split, limits). Filled from the API when the panel
 * opens and after every save; the contract defaults are only the starting point before that.
 */
const initialState: Settings = { ...APP_SETTINGS };

const settings = createSlice({
  name: 'settings',
  initialState,
  reducers: {},
  extraReducers: b => {
    b.addMatcher(api.endpoints.getSettings.matchFulfilled, (_s, a) => a.payload);
    b.addMatcher(api.endpoints.saveSettings.matchFulfilled, (_s, a) => a.payload);
  },
});

export default settings.reducer;

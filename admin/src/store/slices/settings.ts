import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { PLATFORM_SETTINGS } from '../../contract';
import type { Settings } from '../../types/models';

const initialState: Settings = { ...PLATFORM_SETTINGS, referralReward: 100, scratchMin: 25, scratchMax: 150 };

const settings = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    saveSettings: (s, a: PayloadAction<Partial<Settings>>) => ({ ...s, ...a.payload }),
  },
});

export const { saveSettings } = settings.actions;
export default settings.reducer;

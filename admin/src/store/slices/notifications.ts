import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { seedNotifications } from '../../data/content';
import type { SentNotification } from '../../types/models';

const notifications = createSlice({
  name: 'notifications',
  initialState: seedNotifications,
  reducers: {
    sendNotification: (s, a: PayloadAction<SentNotification>) => {
      s.unshift(a.payload);
    },
  },
});

export const { sendNotification } = notifications.actions;
export default notifications.reducer;

import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { seedActivity, seedAdmins } from '../../data/content';
import type { AdminUser } from '../../types/models';
import { nowIso } from '../../utils/format';
import { notify } from './ui';

const admins = createSlice({
  name: 'admins',
  initialState: { users: seedAdmins, activity: seedActivity, nextActivity: seedActivity.length + 1 },
  reducers: {
    saveAdmin: (s, a: PayloadAction<AdminUser>) => {
      const i = s.users.findIndex(x => x.id === a.payload.id);
      if (i >= 0) s.users[i] = a.payload;
      else s.users.push(a.payload);
    },
    toggleAdmin: (s, a: PayloadAction<string>) => {
      const u = s.users.find(x => x.id === a.payload);
      if (u) u.active = !u.active;
    },
  },
  extraReducers: builder => {
    // Every admin action that was done (its snackbar) is written to the activity log; warnings and errors are not.
    builder.addCase(notify, (s, a) => {
      const severity = a.payload.severity ?? 'success';
      if (severity === 'error' || severity === 'warning') return;
      s.activity.unshift({ id: `act-${s.nextActivity}`, who: 'Admin', what: a.payload.message, on: nowIso() });
      s.nextActivity += 1;
    });
  },
});

export const { saveAdmin, toggleAdmin } = admins.actions;
export default admins.reducer;

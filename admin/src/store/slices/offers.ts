import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { seedCoupons } from '../../data/content';
import type { Coupon } from '../../types/models';

const offers = createSlice({
  name: 'offers',
  initialState: seedCoupons,
  reducers: {
    saveCoupon: (s, a: PayloadAction<{ original?: string; coupon: Coupon }>) => {
      const i = s.findIndex(c => c.code === (a.payload.original ?? a.payload.coupon.code));
      if (i >= 0) s[i] = a.payload.coupon;
      else s.unshift(a.payload.coupon);
    },
    toggleCoupon: (s, a: PayloadAction<string>) => {
      const c = s.find(x => x.code === a.payload);
      if (c) c.active = !c.active;
    },
    removeCoupon: (s, a: PayloadAction<string>) => s.filter(c => c.code !== a.payload),
  },
});

export const { saveCoupon, toggleCoupon, removeCoupon } = offers.actions;
export default offers.reducer;

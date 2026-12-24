import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { seedReviews } from '../../data/content';

const reviews = createSlice({
  name: 'reviews',
  initialState: seedReviews,
  reducers: {
    toggleReview: (s, a: PayloadAction<string>) => {
      const r = s.find(x => x.id === a.payload);
      if (r) r.hidden = !r.hidden;
    },
  },
});

export const { toggleReview } = reviews.actions;
export default reviews.reducer;

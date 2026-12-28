import { createSlice } from '@reduxjs/toolkit';
import { seedCustomers } from '../../data/people';

/**
 * Sample customers (their photos, and the global search until it reaches the API).
 * The Customers pages themselves use the API and match these by mobile number.
 */
const customers = createSlice({
  name: 'customers',
  initialState: seedCustomers,
  reducers: {},
});

export default customers.reducer;

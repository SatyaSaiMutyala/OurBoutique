import { createSlice } from '@reduxjs/toolkit';
import { seedOrders } from '../../data/orders';

/**
 * Sample tailoring orders, read only by the Dashboard and Money pages until their phases (6, 8) reach the API.
 * Everything else (Tailoring orders, boutique and customer pages) loads orders from /admin/orders.
 */
const orders = createSlice({ name: 'orders', initialState: seedOrders, reducers: {} });

export default orders.reducer;

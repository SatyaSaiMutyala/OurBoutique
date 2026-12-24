import { configureStore } from '@reduxjs/toolkit';
import admins from './slices/admins';
import agents from './slices/agents';
import boutiques from './slices/boutiques';
import content from './slices/content';
import customers from './slices/customers';
import dresses from './slices/dresses';
import money from './slices/money';
import notifications from './slices/notifications';
import offers from './slices/offers';
import orders from './slices/orders';
import reviews from './slices/reviews';
import services from './slices/services';
import settings from './slices/settings';
import ui from './slices/ui';

export const makeStore = () =>
  configureStore({
    reducer: { ui, settings, customers, boutiques, services, orders, dresses, agents, money, offers, content, reviews, notifications, admins },
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];

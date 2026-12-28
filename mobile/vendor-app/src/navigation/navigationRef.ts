import { createNavigationContainerRef } from '@react-navigation/native';
import type { RootStackParamList } from './types';

/** Lets code outside the screens (an ended login) move the app, e.g. back to Login. */
export const navigationRef = createNavigationContainerRef<RootStackParamList>();

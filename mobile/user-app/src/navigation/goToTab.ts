import { useCallback } from 'react';
import { StackActions, useNavigation, type NavigationProp } from '@react-navigation/native';
import { Routes } from './routes';
import type { MainTabParamList, RootStackParamList } from './types';

export type TabName = keyof MainTabParamList;

/**
 * Opens a bottom tab from anywhere. From a pushed screen the stack goes *back* to the tabs
 * (`popTo`) instead of pushing a second copy of them.
 */
export function useGoToTab() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  return useCallback(
    <T extends TabName>(screen: T, params?: MainTabParamList[T]) =>
      navigation.dispatch(StackActions.popTo(Routes.MainTabs, { screen, params })),
    [navigation],
  );
}

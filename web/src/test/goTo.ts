import { act } from '@testing-library/react';
import type { NavigateFunction } from 'react-router-dom';

/** Set by <LocationProbe /> while renderApp() is mounted. */
export const navigation: { navigate: NavigateFunction | null } = { navigate: null };

/** Client-side navigation inside the rendered app (in-memory state is kept, unlike a fresh render). */
export async function goTo(path: string) {
  const navigate = navigation.navigate;
  if (!navigate) throw new Error('goTo: renderApp() is not mounted');
  await act(async () => {
    await navigate(path);
  });
}

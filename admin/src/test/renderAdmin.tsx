import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../app/App';

/** Renders the whole admin panel at a URL (fresh store each time). */
export function renderAdmin(path = '/') {
  window.history.pushState({}, '', path);
  const user = userEvent.setup();
  return { user, ...render(<App />) };
}

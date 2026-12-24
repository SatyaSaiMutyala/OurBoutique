import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ROUTE_PATHS } from '../app/routePaths';
import { renderAdmin } from './renderAdmin';

describe('every admin page opens', () => {
  it.each(ROUTE_PATHS)('%s', async path => {
    renderAdmin(path);
    const heading = await screen.findByRole('heading', { level: 1 });
    expect(heading.textContent).toBeTruthy();
    expect(screen.queryByText('Page not found')).toBeNull();
  });

  it('shows "Page not found" for an unknown page', async () => {
    renderAdmin('/nope');
    expect(await screen.findByText('Page not found')).toBeInTheDocument();
  });
});

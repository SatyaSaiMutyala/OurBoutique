import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderApp, setViewport, VIEWPORTS } from './renderApp';

/** True when `a` comes before `b` in document order. */
const before = (a: Element, b: Element) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

async function expectViewerAt(position: number, total = 12) {
  const dialog = await screen.findByRole('dialog', { name: 'Sri Vani Boutique' });
  expect(dialog).toHaveAttribute('aria-modal', 'true');
  expect(within(dialog).getByText(`${position} / ${total}`)).toBeInTheDocument();
  expect(within(dialog).getByRole('img', { name: `Sri Vani Boutique — photo ${position} of ${total}` })).toBeInTheDocument();
  return dialog;
}

describe('boutique gallery · desktop', () => {
  it('shows photos before services as 9:16 tiles with "View all"', async () => {
    setViewport(VIEWPORTS.desktop);
    renderApp('/boutiques/sri-vani');
    // Tabs like the app: Photos is the first, default tab; Services comes second.
    expect(await screen.findByRole('heading', { level: 2, name: 'Photos' })).toBeInTheDocument();
    const tabs = screen.getAllByRole('tab');
    expect(tabs.map(t => t.textContent?.replace(/\d+$/, ''))).toEqual(['Photos', 'Services', 'Shop', 'Reviews', 'About']);
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true');
    expect(before(tabs[0], tabs[1])).toBe(true);

    const list = screen.getByRole('list', { name: 'Sri Vani Boutique photos' });
    const tiles = within(list).getAllByRole('button', { name: /^Open photo \d+ of 12$/ });
    expect(tiles).toHaveLength(12);
    expect(tiles.every(t => t.tagName === 'BUTTON')).toBe(true);
    expect(within(tiles[0]).getByRole('img', { name: 'Sri Vani Boutique — photo 1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /View all 12 photos/ })).toBeInTheDocument();

    // Booking CTA no longer mentions measurements (the tailor measures at the home visit).
    expect(screen.queryByText(/Continue to measurements/)).toBeNull();
    expect(screen.getAllByRole('link', { name: /^Continue/ })[0]).toHaveAttribute('href', '/book');
  });

  it('opens the viewer at the tapped tile; Next / → move on; Esc closes', async () => {
    setViewport(VIEWPORTS.desktop);
    const user = userEvent.setup();
    renderApp('/boutiques/sri-vani');
    await user.click(await screen.findByRole('button', { name: 'Open photo 3 of 12' }));
    const dialog = await expectViewerAt(3);

    await user.click(within(dialog).getByRole('button', { name: 'Next photo' }));
    await expectViewerAt(4);
    await user.keyboard('{ArrowRight}');
    await expectViewerAt(5);
    await user.keyboard('{ArrowLeft}');
    await expectViewerAt(4);

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('"View all N photos" opens the viewer at the first photo and wraps around', async () => {
    setViewport(VIEWPORTS.desktop);
    const user = userEvent.setup();
    renderApp('/boutiques/sri-vani');
    await user.click(await screen.findByRole('button', { name: /View all 12 photos/ }));
    const dialog = await expectViewerAt(1);
    await user.click(within(dialog).getByRole('button', { name: 'Previous photo' }));
    await expectViewerAt(12);
    await user.click(within(dialog).getByRole('button', { name: 'Close photos' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });
});

describe('boutique gallery · phone', () => {
  it('Photos is the first, default tab with every photo as a tile; Services comes second', async () => {
    setViewport(VIEWPORTS.phone);
    renderApp('/boutiques/sri-vani');
    await screen.findByRole('heading', { level: 1, name: 'Sri Vani Boutique' });
    const tabs = screen.getAllByRole('tab');
    expect(tabs.map(t => t.textContent)).toEqual(['Photos', 'Services', 'Shop', 'Reviews', 'About']);
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true');

    const list = screen.getByRole('list', { name: 'Sri Vani Boutique photos' });
    const tiles = within(list).getAllByRole('button', { name: /^Open photo \d+ of 12$/ });
    expect(tiles).toHaveLength(12);
    expect(tiles.every(t => t.tagName === 'BUTTON')).toBe(true);
    expect(screen.queryByRole('button', { name: 'Add Gown' })).toBeNull();
  });

  it('opens the viewer at the tapped tile; Next, →, swipe move on; Esc closes', async () => {
    setViewport(VIEWPORTS.phone);
    const user = userEvent.setup();
    renderApp('/boutiques/sri-vani');
    await user.click(await screen.findByRole('button', { name: 'Open photo 2 of 12' }));
    const dialog = await expectViewerAt(2);

    await user.click(within(dialog).getByRole('button', { name: 'Next photo' }));
    await expectViewerAt(3);
    await user.keyboard('{ArrowRight}');
    await expectViewerAt(4);

    // Swipe left → next, swipe right → previous.
    const img = within(dialog).getByRole('img');
    fireEvent.touchStart(img, { touches: [{ clientX: 300, clientY: 400 }] });
    fireEvent.touchEnd(img, { changedTouches: [{ clientX: 120, clientY: 410 }] });
    await expectViewerAt(5);
    fireEvent.touchStart(screen.getByRole('img', { name: /photo 5 of 12/ }), { touches: [{ clientX: 100, clientY: 400 }] });
    fireEvent.touchEnd(screen.getByRole('img', { name: /photo 5 of 12/ }), { changedTouches: [{ clientX: 260, clientY: 395 }] });
    await expectViewerAt(4);

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });
});

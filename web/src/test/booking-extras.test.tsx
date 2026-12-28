import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { partnerStep } from './fakeOrders';
import { goTo } from './goTo';
import { renderApp, setViewport, VIEWPORTS } from './renderApp';

const location = () => screen.getByTestId('location').getAttribute('data-location');
const first = <T,>(items: T[]) => items[0];

let openSpy: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
});
afterEach(() => {
  openSpy.mockRestore();
});

const openedUrl = () => String(openSpy.mock.calls.at(-1)?.[0] ?? '');

/* ─── 1 · Book again → services tab ───────────────────────────── */

describe('Book again opens the boutique’s Services tab', () => {
  it('desktop: cancelled order → Book again', async () => {
    setViewport(VIEWPORTS.desktop);
    const user = userEvent.setup();
    renderApp('/orders/MB1031');
    await user.click(await screen.findByRole('button', { name: /^Cancel booking$/i }));
    const dialog = await screen.findByRole('dialog', { name: /Cancel this booking\?/i });
    await user.click(within(dialog).getByRole('button', { name: /^Cancel booking$/i }));
    expect(await screen.findByRole('link', { name: /Book again/i })).toHaveAttribute('href', '/boutiques/manju-fashion-hub?tab=services');
  });
});

/* ─── 2 · Visit address from the saved addresses ──────────────── */

describe('visit address uses the saved addresses', () => {
  it('desktop: default preselected → change to Work → review, confirmed and track show it', async () => {
    setViewport(VIEWPORTS.desktop);
    const user = userEvent.setup();
    renderApp('/book');

    expect(await screen.findByText(/Visit address · Home/)).toBeInTheDocument();
    expect(screen.getByText('Flat 302, Pearl Plaza, Road No. 36, Jubilee Hills')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Change visit address' }));
    const dialog = await screen.findByRole('dialog', { name: 'Visit address' });
    expect(within(dialog).getByRole('radio', { name: /^Home:/ })).toHaveAttribute('aria-checked', 'true');
    await user.click(within(dialog).getByRole('radio', { name: /^Work:/ }));
    expect(await screen.findByText('Tailor will visit your work address')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(screen.getByText('4th Floor, Cyber Towers, HITEC City, Madhapur')).toBeInTheDocument();
    expect(screen.queryByText(/coming soon/i)).toBeNull();

    await user.click(first(screen.getAllByRole('link', { name: /^Continue/i })));
    expect(await screen.findByText(/Review your booking/i)).toBeInTheDocument();
    expect(screen.getByText('4th Floor, Cyber Towers, HITEC City, Madhapur')).toBeInTheDocument();

    await user.click(first(screen.getAllByRole('button', { name: /Confirm booking/i })));
    expect(await screen.findByText(/Booking request sent, Priya!/i)).toBeInTheDocument();
    expect(screen.getByText(/at 4th Floor, Cyber Towers, HITEC City, Madhapur/)).toBeInTheDocument();

    await goTo('/orders/MB1045');
    expect(await screen.findByText('4th Floor, Cyber Towers, HITEC City, Madhapur')).toBeInTheDocument();
  });

  it('desktop: add a new address from the visit step — it is selected and saved to the address book', async () => {
    setViewport(VIEWPORTS.desktop);
    const user = userEvent.setup();
    renderApp('/book');
    await user.click(await screen.findByRole('button', { name: 'Change visit address' }));
    await user.click(within(await screen.findByRole('dialog', { name: 'Visit address' })).getByRole('button', { name: 'Add new address' }));
    const add = await screen.findByRole('dialog', { name: 'Add address' });
    await user.type(within(add).getByLabelText('Flat / house no., street'), '12 Lotus Lane');
    await user.type(within(add).getByLabelText('Area'), 'Banjara Hills');
    await user.type(within(add).getByLabelText('Pincode'), '500034');
    await user.click(within(add).getByRole('button', { name: 'Save address' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(await screen.findByText('12 Lotus Lane, Banjara Hills')).toBeInTheDocument();

    await goTo('/account/addresses');
    expect((await screen.findAllByText(/12 Lotus Lane/)).length).toBeGreaterThan(0);
  });

  it('phone: Book Appointment → Change → pick Work → review and confirmed show it', async () => {
    setViewport(VIEWPORTS.phone);
    const user = userEvent.setup();
    renderApp('/book?step=visit');
    expect(await screen.findByRole('heading', { level: 1, name: 'Book Appointment' })).toBeInTheDocument();
    expect(screen.getByText('Flat 302, Pearl Plaza, Road No. 36, Jubilee Hills')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Change visit address' }));
    await user.click(within(await screen.findByRole('dialog', { name: 'Visit address' })).getByRole('radio', { name: /^Work:/ }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(await screen.findByText('4th Floor, Cyber Towers, HITEC City, Madhapur')).toBeInTheDocument();
    expect(screen.queryByText(/coming soon/i)).toBeNull();

    await user.click(within(screen.getByTestId('sticky-footer')).getByRole('button', { name: 'Review Booking' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Review Booking' })).toBeInTheDocument();
    expect(screen.getByText('4th Floor, Cyber Towers, HITEC City, Madhapur')).toBeInTheDocument();
    await user.click(within(screen.getByTestId('sticky-footer')).getByRole('button', { name: 'Confirm booking' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Booking request sent' })).toBeInTheDocument();
    expect(screen.getByText('4th Floor, Cyber Towers, HITEC City, Madhapur')).toBeInTheDocument();

    await goTo('/orders/MB1045');
    expect(await screen.findByText('4th Floor, Cyber Towers, HITEC City, Madhapur')).toBeInTheDocument();
  });
});

/* ─── 3 · Style carries into the booking ──────────────────────── */

describe('a style picked on Book Tailor carries into the booking', () => {
  it('desktop: /tailoring?style=lehenga → Book Now → Lehenga preselected and highlighted', async () => {
    setViewport(VIEWPORTS.desktop);
    const user = userEvent.setup();
    renderApp('/tailoring?style=lehenga');
    const book = await screen.findByRole('link', { name: 'Book Now at Sri Vani Boutique' });
    expect(book).toHaveAttribute('href', '/boutiques/sri-vani?tab=services&style=lehenga');
    await user.click(book);

    const pick = await screen.findByRole('group', { name: 'Lehenga Choli, your pick' });
    expect(within(pick).getByText('Your pick')).toBeInTheDocument();
    expect(await within(pick).findByRole('group', { name: 'Lehenga Choli quantity' })).toHaveTextContent('1');
    // The style replaces the default item.
    expect(screen.getByRole('button', { name: 'Add Blouse' })).toBeInTheDocument();
    expect(screen.getAllByText('1 item selected').length).toBeGreaterThan(0);

    await user.click(first(screen.getAllByRole('link', { name: /^Continue/i })));
    await user.click(first(await screen.findAllByRole('link', { name: /^Continue/i })));
    expect(await screen.findByText(/Review your booking/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Lehenga Choli/).length).toBeGreaterThan(0);
  });

  it('desktop: the Boutiques list passes a single selected style too', async () => {
    setViewport(VIEWPORTS.desktop);
    renderApp('/boutiques?style=gown');
    const book = first(await screen.findAllByRole('link', { name: /^Book Now at / }));
    expect(book.getAttribute('href')).toMatch(/\?tab=services&style=gown$/);
  });

  it('phone: /tailoring?style=saree-blouse → Book Now → Saree Blouse preselected', async () => {
    setViewport(VIEWPORTS.phone);
    const user = userEvent.setup();
    renderApp('/tailoring?style=saree-blouse');
    const book = await screen.findByRole('link', { name: 'Book Now at Sri Vani Boutique' });
    expect(book).toHaveAttribute('href', '/boutiques/sri-vani?tab=services&style=saree-blouse');
    await user.click(book);
    const pick = await screen.findByRole('group', { name: 'Saree Blouse, your pick' });
    expect(await within(pick).findByRole('group', { name: 'Saree Blouse quantity' })).toHaveTextContent('1');
    expect(screen.getByRole('button', { name: 'Add Blouse' })).toBeInTheDocument();
  });

  it('a style the boutique doesn’t offer leaves the cart alone', async () => {
    setViewport(VIEWPORTS.phone);
    renderApp('/boutiques/sri-vani?tab=services&style=sherwani');
    expect(await screen.findByRole('group', { name: 'Blouse quantity' })).toHaveTextContent('2');
    expect(screen.queryByText('Your pick')).toBeNull();
  });
});

/* ─── 4 · Saved boutiques ─────────────────────────────────────── */

describe('saved boutiques persist and show on /saved', () => {
  it('desktop: Save on the boutique page → Saved boutiques section', async () => {
    setViewport(VIEWPORTS.desktop);
    const user = userEvent.setup();
    renderApp('/boutiques/sri-vani');
    await user.click(await screen.findByRole('button', { name: 'Save' }));
    expect(await screen.findByText('Saved to your boutiques')).toBeInTheDocument();

    await goTo('/saved');
    expect(await screen.findByRole('heading', { level: 1, name: 'Saved boutiques' })).toBeInTheDocument();
    const list = screen.getByRole('list', { name: 'Saved boutiques' });
    expect(within(list).getByRole('link', { name: 'Book Now at Sri Vani Boutique' })).toHaveAttribute('href', '/boutiques/sri-vani?tab=services');

    // Still saved when coming back; un-save removes it.
    await goTo('/boutiques/sri-vani');
    const saved = await screen.findByRole('button', { name: 'Remove from saved' });
    expect(saved).toHaveAttribute('aria-pressed', 'true');
    await user.click(saved);
    await goTo('/saved');
    expect(await screen.findByRole('heading', { level: 1, name: 'No saved dresses yet' })).toBeInTheDocument();
  });

  it('phone: heart on the boutique screen → Saved boutiques on /saved', async () => {
    setViewport(VIEWPORTS.phone);
    const user = userEvent.setup();
    renderApp('/boutiques/ritu-designer-studio');
    await user.click(await screen.findByRole('button', { name: 'Save' }));
    expect(screen.getByRole('button', { name: 'Remove from saved' })).toHaveAttribute('aria-pressed', 'true');

    await goTo('/saved');
    expect(await screen.findByRole('heading', { level: 2, name: 'Saved boutiques' })).toBeInTheDocument();
    const list = screen.getByRole('list', { name: 'Saved boutiques' });
    expect(within(list).getByRole('link', { name: /^Book Now at Ritu/ })).toBeInTheDocument();
  });
});

/* ─── 5 · Chat, reschedule, gallery, share ────────────────────── */

describe('no more “coming soon” in booking / order screens', () => {
  it('desktop track: Chat opens WhatsApp with the tailor; Reschedule moves the visit', async () => {
    setViewport(VIEWPORTS.desktop);
    const user = userEvent.setup();
    renderApp('/orders/MB1031');
    await user.click(first(await screen.findAllByRole('button', { name: /^Chat/ })));
    expect(openedUrl()).toMatch(/^https:\/\/wa\.me\/919849011122\?text=.*MB1031/);
    expect(openSpy.mock.calls.at(-1)?.[1]).toBe('_blank');

    await user.click(screen.getByRole('button', { name: 'Reschedule visit' }));
    const dialog = await screen.findByRole('dialog', { name: 'Reschedule home visit' });
    expect(within(dialog).getByRole('button', { name: '12:00 PM (full)' })).toBeDisabled();
    await user.click(within(dialog).getByRole('button', { name: 'Thu, 4 Dec' }));
    await user.click(within(dialog).getByRole('button', { name: '6:00 PM' }));
    await user.click(within(dialog).getByRole('button', { name: 'Reschedule visit' }));
    expect(await screen.findByText('Home visit moved to Thu, 4 Dec · 6:00 PM')).toBeInTheDocument();
    expect(screen.getAllByText(/Tailor visits Thu, 4 Dec at 6:00 PM/).length).toBeGreaterThan(0);
  });

  it('desktop track: no Reschedule once the tailor has visited', async () => {
    setViewport(VIEWPORTS.desktop);
    renderApp('/orders/MB1039');
    expect((await screen.findAllByText(/Measurements done/)).length).toBeGreaterThan(0);
    expect(screen.queryByRole('button', { name: 'Reschedule visit' })).toBeNull();
  });

  it('phone track: Chat → WhatsApp, Reschedule → sheet updates the visit', async () => {
    setViewport(VIEWPORTS.phone);
    const user = userEvent.setup();
    renderApp('/orders/MB1031');
    await user.click(await screen.findByRole('button', { name: 'Chat with Manju Rani' }));
    expect(openedUrl()).toMatch(/^https:\/\/wa\.me\/919849011122/);
    expect(await screen.findByText('Opening WhatsApp chat with Manju Rani')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Reschedule visit' }));
    const dialog = await screen.findByRole('dialog', { name: 'Reschedule home visit' });
    await user.click(within(dialog).getByRole('button', { name: 'Fri, 5 Dec' }));
    await user.click(within(dialog).getByRole('button', { name: '10:00 AM' }));
    await user.click(within(dialog).getByRole('button', { name: 'Reschedule visit' }));
    expect(await screen.findByText('Home visit moved to Fri, 5 Dec · 10:00 AM')).toBeInTheDocument();
    expect(screen.getByText('Fri, 5 Dec · 10:00 AM')).toBeInTheDocument();
  });

  it('phone: a requested booking can be rescheduled too; confirmed screen Chat opens WhatsApp', async () => {
    setViewport(VIEWPORTS.phone);
    const user = userEvent.setup();
    renderApp('/book/review');
    await user.click(within(await screen.findByTestId('sticky-footer')).getByRole('button', { name: 'Confirm booking' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Booking request sent' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Chat with Sri Vani Boutique on WhatsApp' }));
    expect(openedUrl()).toMatch(/^https:\/\/wa\.me\/919848012345\?text=.*MB1045/);

    await goTo('/orders/MB1045');
    expect(await screen.findByRole('button', { name: 'Reschedule visit' })).toBeInTheDocument();
  });

  it('desktop confirmed: Chat with boutique opens WhatsApp', async () => {
    setViewport(VIEWPORTS.desktop);
    const user = userEvent.setup();
    renderApp('/orders/MB1031/confirmed');
    await user.click(await screen.findByRole('button', { name: /Chat with boutique/ }));
    expect(openedUrl()).toMatch(/^https:\/\/wa\.me\/919849011122/);
  });

  it('desktop review + payment: “Chat with Meera” opens support WhatsApp', async () => {
    setViewport(VIEWPORTS.desktop);
    const user = userEvent.setup();
    renderApp('/book/review');
    await user.click(await screen.findByRole('button', { name: /Chat with Meera/ }));
    expect(openedUrl()).toMatch(/^https:\/\/wa\.me\/914045678900/);
  });

  it('phone design step: Gallery opens the boutique’s Photos tab', async () => {
    setViewport(VIEWPORTS.phone);
    const user = userEvent.setup();
    renderApp('/book');
    await user.click(await screen.findByRole('button', { name: 'Design gallery' }));
    await waitFor(() => expect(location()).toBe('/boutiques/sri-vani?tab=photos'));
    expect(await screen.findByRole('tab', { name: /Photos/, selected: true })).toBeInTheDocument();
  });

  it('boutique Share copies the link when the browser has no share sheet', async () => {
    setViewport(VIEWPORTS.desktop);
    const user = userEvent.setup();
    renderApp('/boutiques/sri-vani');
    await user.click(await screen.findByRole('button', { name: 'Share' }));
    expect(await screen.findByText('Boutique link copied')).toBeInTheDocument();
    await expect(navigator.clipboard.readText()).resolves.toMatch(/\/boutiques\/sri-vani$/);
  });

  it('boutique Share uses the native share sheet when available', async () => {
    setViewport(VIEWPORTS.phone);
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', { configurable: true, value: share });
    try {
      const user = userEvent.setup();
      renderApp('/boutiques/sri-vani');
      await user.click(await screen.findByRole('button', { name: 'Share' }));
      expect(share).toHaveBeenCalledWith(expect.objectContaining({ title: 'Sri Vani Boutique', url: expect.stringMatching(/\/boutiques\/sri-vani$/) }));
    } finally {
      Reflect.deleteProperty(navigator, 'share');
    }
  });
});

/* ─── 7 · The boutique moves the order (partner app), the site follows ─── */

describe('an order booked now, moved by the boutique in the partner app', () => {
  /** She comes back to the tab: her orders are asked for again (never on a timer). */
  const comeBack = () => window.dispatchEvent(new Event('focus'));
  const PRIYA = [36, 30, 38, 14, 10, 16, 14, 6];

  it('desktop: request → accepted → measurements (pay) → stitching stages → out for delivery → confirm & rate', async () => {
    setViewport(VIEWPORTS.desktop);
    const user = userEvent.setup();
    renderApp('/book/review');
    await user.click(first(await screen.findAllByRole('button', { name: /Confirm booking/i })));
    expect(await screen.findByText(/Booking request sent, Priya!/i)).toBeInTheDocument();

    // The boutique accepts; the tailor visits and measures → payment due.
    partnerStep('MB1045', { type: 'partnerAccept' });
    partnerStep('MB1045', { type: 'partnerSubmitMeasurements' }, { measurements: { takenBy: 'Lakshmi Devi', takenOn: 'Wed, 3 Dec · 4:00 PM', people: [{ person: 'Priya', values: PRIYA }] } });
    comeBack();
    await goTo('/orders/MB1045');
    expect((await screen.findAllByText(/Measurements done — pay ₹600/)).length).toBeGreaterThan(0);
    expect(screen.getByText('Taken by Lakshmi Devi · Wed, 3 Dec · 4:00 PM')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: "Priya's measurements" })).toBeInTheDocument();
    // Other orders stay as they are.
    await goTo('/orders/MB1031');
    expect((await screen.findAllByText(/Tailor visits Tue, 9 Dec/)).length).toBeGreaterThan(0);

    // Customer pays the advance → the boutique works through the stages → hands it to Ramesh.
    await goTo('/orders/MB1045/pay');
    await user.click(first(await screen.findAllByRole('button', { name: /^Pay ₹600/ })));
    await waitFor(() => expect(location()).toBe('/orders/MB1045'), { timeout: 10000 });
    for (const status of ['cutting', 'stitching', 'qualityCheck', 'ready'] as const) partnerStep('MB1045', { type: 'partnerSetWorkStatus', status });
    partnerStep('MB1045', { type: 'partnerHandover' }, {
      delivery: { by: 'agent', agent: { id: 'ag-ramesh', name: 'Ramesh', phone: '9700011223', area: 'Jubilee Hills', vehicle: 'Bike', active: true }, at: new Date().toISOString() },
    });
    comeBack();
    expect((await screen.findAllByText(/Arriving in ~20 minutes/, {}, { timeout: 10000 })).length).toBeGreaterThan(0);

    // Customer pays the balance online, then confirms delivery and rates.
    await user.click(first(screen.getAllByRole('link', { name: /Pay ₹900/i })));
    await user.click(await screen.findByRole('button', { name: 'Pay ₹900 online' }));
    await user.click(first(await screen.findAllByRole('button', { name: /^Pay ₹900/ })));
    expect(await screen.findByText(/Balance of ₹900 paid/, {}, { timeout: 5000 })).toBeInTheDocument();
    await user.click(first(await screen.findAllByRole('radio', { name: /^5 stars$/i })));
    await user.click(first(screen.getAllByRole('button', { name: /^Confirm delivery/i })));
    expect(await screen.findByText(/Thanks, Priya!/i)).toBeInTheDocument();
  });

  it('a cancelled booking stays cancelled — the boutique can’t accept it any more', async () => {
    setViewport(VIEWPORTS.phone);
    const user = userEvent.setup();
    renderApp('/book/review');
    await user.click(within(await screen.findByTestId('sticky-footer')).getByRole('button', { name: 'Confirm booking' }));
    await goTo('/orders/MB1045');
    await user.click(await screen.findByRole('button', { name: 'Cancel booking' }));
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Yes, cancel' }));
    expect((await screen.findAllByText('Booking cancelled')).length).toBeGreaterThan(0);
    partnerStep('MB1045', { type: 'partnerAccept' });
    comeBack();
    await new Promise(r => setTimeout(r, 300));
    expect(screen.getAllByText('Booking cancelled').length).toBeGreaterThan(0);
    expect(screen.queryByText(/Measurements done/)).toBeNull();
  });
});

/* ─── coupons match the customer app ──────────────────────────── */

describe('coupons', () => {
  it('supports the admin’s codes FIRST100, FEST25, MAGGAM150 and BRIDE (PRIYA100 is Priya’s referral code, not a coupon)', async () => {
    const { findCoupon } = await import('../data/coupons');
    for (const code of ['FIRST100', 'FEST25', 'MAGGAM150', 'BRIDE']) expect(findCoupon(code)?.code).toBe(code);
    expect(findCoupon('PRIYA100')).toBeUndefined();
  });
});

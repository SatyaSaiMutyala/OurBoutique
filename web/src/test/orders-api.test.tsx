import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { DEFAULT_INSTRUCTIONS } from '../data/booking';
import { fakeApi } from './fakeApi';
import { fakeOrders, moveRewards, partnerStep, rewardsOf } from './fakeOrders';
import { renderApp, setViewport, VIEWPORTS } from './renderApp';
import { liveSend } from './fakeSocket';

/** Phase 4: tailoring orders live on the server — booking, the lifecycle and every refusal come from it. */
const first = <T,>(items: T[]) => items[0]!;
const latest = () => fakeOrders.byCustomer.get('cus-priya')![0]!;
const location = () => screen.getByTestId('location').getAttribute('data-location');

describe('tailoring orders from the API', () => {
  it('sends the booking: one item per piece, the visit date, the address, the reference photo and the note', async () => {
    setViewport(VIEWPORTS.desktop);
    const user = userEvent.setup();
    renderApp('/book/review');
    await user.click(first(await screen.findAllByRole('button', { name: /Confirm booking/i })));
    expect(await screen.findByText(/Booking request sent, Priya!/i)).toBeInTheDocument();
    const o = latest();
    expect(o.id).toBe('MB1045');
    expect(o.items.map(i => [i.itemId, i.person, i.designLevelId])).toEqual([
      ['blouse', 'Priya', 'basic'],
      ['blouse', 'Priya', 'basic'],
    ]);
    // Sun 30 Nov is "today" in the tests: the 3rd visit day is Wed 3 Dec.
    expect(o.visit).toMatchObject({ date: '2025-12-03', time: '4:00 PM', code: 'TV1045' });
    expect(o.visit.address).toMatch(/Jubilee Hills/);
    expect(o.referencePhoto).toBe('asset:gallery/goldMaggamBride');
    expect(o.notes).toBe(DEFAULT_INSTRUCTIONS);
    // The server's prices: 2 × ₹700 = ₹1,400, under ₹1,500 so the ₹100 home visit is charged.
    expect(o.bill).toMatchObject({ stitching: 1400, customerTotal: 1500, advance: 600, balance: 900 });
  });

  it('her rewards come off by themselves (a Rewards line) and the server takes the same', async () => {
    setViewport(VIEWPORTS.desktop);
    moveRewards('cus-priya', 'scratch', 120, 'MB0987');
    const user = userEvent.setup();
    renderApp('/book/review');
    // 2 × ₹700 = ₹1,400 − ₹120 rewards + ₹100 home visit = ₹1,380.
    expect((await screen.findAllByText('Rewards')).length).toBeGreaterThan(0);
    expect(screen.getAllByText('−₹120').length).toBeGreaterThan(0);
    expect(screen.getAllByText('₹1,380').length).toBeGreaterThan(0);
    await user.click(first(await screen.findAllByRole('button', { name: /Confirm booking/i })));
    expect(await screen.findByText(/Booking request sent, Priya!/i)).toBeInTheDocument();
    expect(latest().bill).toMatchObject({ rewards: 120, customerTotal: 1380 });
    expect(rewardsOf('cus-priya').balance).toBe(0);
  });

  it('a friend’s referral code: never her own, and only on a first booking', async () => {
    setViewport(VIEWPORTS.desktop);
    const user = userEvent.setup();
    renderApp('/book/review');
    const box = await screen.findByRole('textbox', { name: 'Coupon code' });
    await user.type(box, 'PRIYA100');
    await user.click(screen.getByRole('button', { name: 'Apply' }));
    expect(await screen.findByText('That’s your own referral code · share it with friends instead.')).toBeInTheDocument();
    await user.clear(box);
    await user.type(box, 'sneha100');
    await user.click(screen.getByRole('button', { name: 'Apply' }));
    expect(await screen.findByText('A friend’s referral code works only on your first booking.')).toBeInTheDocument();
  });

  it('a boutique that stopped taking bookings: the server’s sentence, and she stays on the review page', async () => {
    setViewport(VIEWPORTS.desktop);
    const user = userEvent.setup();
    renderApp('/book/review');
    const confirm = first(await screen.findAllByRole('button', { name: /Confirm booking/i }));
    fakeApi.boutiques.find(b => b.id === 'sri-vani')!.online = false;
    await user.click(confirm);
    expect(await screen.findByText('Sri Vani Boutique isn’t taking new bookings right now. Please pick another boutique.')).toBeInTheDocument();
    expect(location()).toBe('/book/review');
    expect(fakeOrders.byCustomer.get('cus-priya')!.some(o => o.id === 'MB1045')).toBe(false);
  });

  it('live: the tailor measures in the partner app and her open order page shows it at once', async () => {
    setViewport(VIEWPORTS.desktop);
    renderApp('/orders/MB1031');
    expect((await screen.findAllByText(/Tailor visits Tue, 9 Dec/)).length).toBeGreaterThan(0);
    partnerStep('MB1031', { type: 'partnerSubmitMeasurements' });
    // The server says the order changed (WebSocket) — no reload, no coming back to the tab.
    liveSend({ tags: ['orders'], id: 'MB1031' });
    expect((await screen.findAllByText(/Measurements done — pay/)).length).toBeGreaterThan(0);
  });

  it('a booking the tailor has already measured can’t be cancelled: the server says so', async () => {
    setViewport(VIEWPORTS.laptop);
    const user = userEvent.setup();
    renderApp('/orders/MB1031');
    await user.click(await screen.findByRole('button', { name: /^Cancel booking$/i }));
    // Meanwhile the tailor visited and measured (partner app).
    partnerStep('MB1031', { type: 'partnerSubmitMeasurements' });
    const dialog = await screen.findByRole('dialog', { name: /Cancel this booking\?/i });
    await user.click(within(dialog).getByRole('button', { name: /^Cancel booking$/i }));
    expect(await screen.findByText('This order can’t be cancelled now — the tailor has already measured. Please contact support.')).toBeInTheDocument();
    expect(latest().status).not.toBe('cancelled');
  });

  it('an uploaded reference photo goes to /uploads first and the booking keeps its link', async () => {
    setViewport(VIEWPORTS.desktop);
    const user = userEvent.setup();
    renderApp('/book');
    const input = (await screen.findAllByLabelText(/upload/i, { selector: 'input[type="file"]' }))[0] as HTMLInputElement;
    await user.upload(input, new File(['photo'], 'neck.jpg', { type: 'image/jpeg' }));
    await user.click(first(screen.getAllByRole('link', { name: /^Continue/i })));
    await user.click(first(await screen.findAllByRole('button', { name: /Confirm booking/i })));
    expect(await screen.findByText(/Booking request sent, Priya!/i)).toBeInTheDocument();
    await waitFor(() => expect(latest().referencePhoto).toMatch(/^https:\/\/cdn\.test\/uploads\/up-\d+\.jpg$/));
  });
});

import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderApp, setViewport, VIEWPORTS } from '../renderApp';

const location = () => screen.getByTestId('location').getAttribute('data-location');
const tailors = () => screen.getByRole('list', { name: 'Tailors' });
const tailorNames = () => within(tailors()).getAllByRole('heading', { level: 3 }).map(h => h.textContent);
const ALL_TAILORS = ['Sri Vani Boutique', 'Ritu Designer Studio', 'Manju Fashion Hub', 'Trendy Stitches', 'Elegant Trends', 'Lakshmi Tailors'];

describe.each([
  ['laptop', VIEWPORTS.laptop],
  ['desktop', VIEWPORTS.desktop],
])('website Home (%s)', (_, width) => {
  it('renders the redesign home: hero, actions, categories, promo, boutiques, trending', async () => {
    setViewport(width);
    renderApp('/');
    expect(await screen.findByRole('heading', { level: 1, name: 'Your Complete Fashion Destination' })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.queryByTestId('mobile-shell')).toBeNull();
    const main = within(screen.getByRole('main'));

    const hero = screen.getByRole('region', { name: 'Your Complete Fashion Destination' });
    expect(within(hero).getByRole('link', { name: 'Book Tailor' })).toHaveAttribute('href', '/tailoring');
    expect(within(hero).getByRole('link', { name: 'Shop Dresses' })).toHaveAttribute('href', '/shop');

    const actions = within(screen.getByRole('navigation', { name: 'Quick actions' }));
    expect(actions.getByRole('link', { name: /^Book Tailor/ })).toHaveAttribute('href', '/tailoring');
    expect(actions.getByRole('link', { name: /^Shop Dresses/ })).toHaveAttribute('href', '/shop');
    expect(actions.getByRole('link', { name: /^Find Boutiques/ })).toHaveAttribute('href', '/boutiques');

    expect(main.getByRole('heading', { level: 2, name: 'Customise by Category' })).toBeInTheDocument();
    expect(main.getByRole('link', { name: 'Customise Blouses' })).toHaveAttribute('href', '/tailoring?style=blouse');
    expect(main.getByRole('link', { name: 'Customise Long Gowns' })).toHaveAttribute('href', '/tailoring?style=gown');

    expect(main.getByRole('heading', { level: 2, name: 'Want a Custom Dress or Blouse?' })).toBeInTheDocument();
    expect(main.getByRole('link', { name: 'Upload Design' })).toHaveAttribute('href', '/tailoring');

    const top = within(screen.getByRole('list', { name: 'Top boutiques' }));
    expect(top.getAllByRole('listitem')).toHaveLength(3);
    expect(top.getByRole('link', { name: 'Explore Sri Vani Boutique' })).toHaveAttribute('href', '/boutiques/sri-vani');

    const trending = within(screen.getByRole('list', { name: 'Trending dresses' }));
    expect(trending.getAllByRole('listitem')).toHaveLength(4);
    expect(trending.getByRole('link', { name: /^Pink Embroidered Kurti, Rs\. 799/ })).toHaveAttribute('href', '/shop/product/pink-embroidered-kurti');

    // Restyled extras below.
    expect(main.getByRole('heading', { level: 2, name: 'How Tailoring Works' })).toBeInTheDocument();
    expect(main.getByRole('heading', { level: 2, name: 'Questions, Answered' })).toBeInTheDocument();
  });

  it('shows the order that needs payment and links to it', async () => {
    setViewport(width);
    renderApp('/');
    const spot = await screen.findByTestId('order-spotlight');
    expect(within(spot).getByRole('link', { name: /^Pay order #/ }).getAttribute('href')).toMatch(/^\/orders\/\w+\/pay$/);
  });

  it('opens Book a Tailor filtered by the category tile', async () => {
    setViewport(width);
    const user = userEvent.setup();
    renderApp('/');
    await user.click(await screen.findByRole('link', { name: 'Customise Lehengas' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Book a Tailor' })).toBeInTheDocument();
    expect(location()).toBe('/tailoring?style=lehenga');
    expect(within(screen.getByRole('group', { name: 'Categories' })).getByRole('button', { name: 'Lehengas' })).toHaveAttribute('aria-pressed', 'true');
    expect(tailorNames()).toEqual(['Sri Vani Boutique', 'Manju Fashion Hub', 'Elegant Trends']);
  });
});

describe.each([
  ['laptop', VIEWPORTS.laptop],
  ['desktop', VIEWPORTS.desktop],
])('website Book a Tailor /tailoring (%s)', (_, width) => {
  it('renders hero, steps, filters, search, category tiles and tailor cards', async () => {
    setViewport(width);
    renderApp('/tailoring');
    expect(await screen.findByRole('heading', { level: 1, name: 'Book a Tailor' })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByText('Get your designs stitched with expert tailors')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Your Style Our Stitch' })).toBeInTheDocument();

    const steps = screen.getByRole('list', { name: 'Booking steps' });
    expect(within(steps).getByText('Select Tailor').closest('li')).toHaveAttribute('aria-current', 'step');
    expect(within(steps).getByText('Choose Design')).toBeInTheDocument();
    expect(within(steps).getByText('Book Appointment')).toBeInTheDocument();

    expect(screen.getByRole('heading', { level: 2, name: 'Filters' })).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: 'Search tailors' })).toHaveAttribute('placeholder', 'Search by location or tailor name...');

    const chips = within(screen.getByRole('group', { name: 'Categories' }));
    expect(chips.getAllByRole('button').map(b => b.textContent)).toEqual(["Women's Wear", 'Kurtis', 'Sarees', 'Lehengas', 'Blouses', 'More']);
    expect(chips.getByRole('button', { name: "Women's Wear" })).toHaveAttribute('aria-pressed', 'true');

    expect(tailorNames()).toEqual(ALL_TAILORS);
    const first = within(within(tailors()).getAllByRole('listitem')[0]);
    expect(first.getByText('4.8')).toBeInTheDocument();
    expect(first.getByText('(3.2k reviews)')).toBeInTheDocument();
    expect(first.getByText(/^Jubilee Hills, Hyderabad/)).toBeInTheDocument();
    expect(first.getByText('Verified Tailor')).toBeInTheDocument();
    expect(first.getByText('Maggam')).toBeInTheDocument();
    expect(first.getByText('Starting from')).toBeInTheDocument();
    expect(first.getByText('Rs. 700')).toBeInTheDocument();
    expect(first.getByRole('img', { name: 'Tailor at Sri Vani Boutique' })).toBeInTheDocument();
  });

  it('Book Now selects the boutique and opens it', async () => {
    setViewport(width);
    const user = userEvent.setup();
    renderApp('/tailoring');
    await user.click(await screen.findByRole('link', { name: 'Book Now at Manju Fashion Hub' }));
    await waitFor(() => expect(location()).toBe('/boutiques/manju-fashion-hub?tab=services'));
    expect(await screen.findAllByText(/Manju Fashion Hub/)).not.toHaveLength(0);
  });

  it('honours ?style= and filters by the category tiles, More styles, search and quick filters', async () => {
    setViewport(width);
    const user = userEvent.setup();
    renderApp('/tailoring?style=blouse');
    const chips = within(await screen.findByRole('group', { name: 'Categories' }));
    expect(chips.getByRole('button', { name: 'Blouses' })).toHaveAttribute('aria-pressed', 'true');
    expect(tailorNames()).toEqual(ALL_TAILORS);

    await user.click(chips.getByRole('button', { name: 'Lehengas' }));
    expect(location()).toBe('/tailoring?style=lehenga');
    expect(tailorNames()).toEqual(['Sri Vani Boutique', 'Manju Fashion Hub', 'Elegant Trends']);

    await user.click(chips.getByRole('button', { name: 'More styles' }));
    await user.click(within(screen.getByRole('group', { name: 'More styles' })).getByRole('button', { name: 'Anarkalis' }));
    expect(location()).toBe('/tailoring?style=anarkali');
    expect(chips.getByRole('button', { name: 'More styles, Anarkalis selected' })).toBeInTheDocument();
    expect(tailorNames()).toEqual(['Ritu Designer Studio', 'Manju Fashion Hub', 'Trendy Stitches']);

    await user.click(chips.getByRole('button', { name: "Women's Wear" }));
    expect(tailorNames()).toEqual(ALL_TAILORS);

    await user.type(screen.getByRole('searchbox', { name: 'Search tailors' }), 'Banjara');
    await waitFor(() => expect(tailorNames()).toEqual(['Manju Fashion Hub', 'Elegant Trends']));

    await user.click(screen.getByRole('button', { name: 'Fastrack 24 hrs' }));
    expect(tailorNames()).toEqual(['Manju Fashion Hub']);
    expect(location()).toContain('fastrack=1');

    await user.type(screen.getByRole('searchbox', { name: 'Search tailors' }), 'zzz');
    expect(await screen.findByRole('heading', { name: 'No tailors match' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(tailorNames()).toEqual(ALL_TAILORS);
  });
});

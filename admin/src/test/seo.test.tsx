/**
 * Admin → SEO: the website's Google titles and descriptions, each page's and each boutique's / dress's
 * own text, Google tools, redirects and the SEO check. Everything an admin needs for Google is here.
 */
import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fakeApiState, setFakeAccess } from './fakeApi';
import { renderAdmin } from './renderAdmin';

describe('admin → SEO', () => {
  it('the SEO check says what to fix; the website address is saved from the Website tab', async () => {
    const { user } = renderAdmin('/seo');
    await screen.findByRole('heading', { name: 'SEO' });
    expect(await screen.findByText('Add the website address — without it there is no sitemap and shared links have no address.')).toBeInTheDocument();
    expect(screen.getByText('Add the website address first')).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: 'Website' })[0]!);

    const address = await screen.findByLabelText('Website address');
    await user.type(address, 'http://mysite');
    await user.click(screen.getAllByRole('button', { name: 'Save' })[0]!);
    expect(await screen.findByText('Enter the website address like https://www.mystyleboutique.in (https, no page after it).')).toBeInTheDocument();

    await user.clear(address);
    await user.type(address, 'https://www.mystyleboutique.in/');
    await user.click(screen.getAllByRole('button', { name: 'Save' })[0]!);
    expect(await screen.findByText('SEO saved · Google sees it the next time it visits; shared links show it now.')).toBeInTheDocument();
    await waitFor(() => expect(address).toHaveValue('https://www.mystyleboutique.in'));
    // The sitemap link shows once there is an address.
    expect(await screen.findByRole('link', { name: 'https://www.mystyleboutique.in/sitemap.xml' })).toBeInTheDocument();
  });

  it('a page’s own title shows in the Google preview with the site name, with a letter count', async () => {
    const { user } = renderAdmin('/seo?tab=pages');
    const home = (await screen.findByText('Home')).closest('.MuiPaper-root') as HTMLElement;
    const title = within(home).getByLabelText('Title');
    expect(title).toHaveAttribute('placeholder', 'Tailors at your doorstep');
    await user.type(title, 'Tailors at home in Hyderabad');
    expect(within(home).getByTestId('google-preview')).toHaveTextContent('Tailors at home in Hyderabad · My Style Boutique');
    expect(within(home).getByText(/With the site name · 48 \/ 60 letters/)).toBeInTheDocument();
    await user.click(within(home).getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('SEO saved · Google sees it the next time it visits; shared links show it now.')).toBeInTheDocument();
    expect(await within(home).findByRole('button', { name: 'Use built-in text' })).toBeInTheDocument();
  });

  it('a boutique gets its own Google text, then shows “Own text”', async () => {
    const { user } = renderAdmin('/seo?tab=boutiques');
    await user.click(await screen.findByText('Sri Vani Boutique'));
    const dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByLabelText('Title'), 'Sri Vani — maggam blouses');
    expect(within(dialog).getByTestId('google-preview')).toHaveTextContent('Sri Vani — maggam blouses · My Style Boutique');
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('Sri Vani Boutique’s Google text saved.')).toBeInTheDocument();
    const row = (await screen.findByText('Sri Vani Boutique')).closest('tr')!;
    await waitFor(() => expect(within(row).getByText('Own text')).toBeInTheDocument());
  });

  it('redirects: added, a taken old address is explained', async () => {
    const { user } = renderAdmin('/seo?tab=redirects');
    expect(await screen.findByText('/sri-vani-boutique')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Add redirect' }));
    let dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByLabelText('Old address'), '/Old-Shop/');
    await user.type(within(dialog).getByLabelText('Goes to'), '/shop');
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('/old-shop now sends people on to its new address.')).toBeInTheDocument();
    expect(await screen.findByText('/old-shop')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Add redirect' }));
    dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByLabelText('Old address'), '/old-shop');
    await user.type(within(dialog).getByLabelText('Goes to'), '/festive');
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));
    expect(await within(dialog).findByText('/old-shop already has a redirect · edit that one instead.')).toBeInTheDocument();
  });

  it('support sees SEO View only; with None the menu has no SEO', async () => {
    fakeApiState.signedInAs = 'ad-3';
    const { user, unmount } = renderAdmin('/seo?tab=general');
    expect(await screen.findByText('View only')).toBeInTheDocument();
    const address = await screen.findByLabelText('Website address');
    await user.type(address, 'https://x.in');
    for (const b of screen.getAllByRole('button', { name: 'Save' })) expect(b).toBeDisabled();
    unmount();

    setFakeAccess('ad-3', { seo: 'none' });
    const second = renderAdmin('/seo');
    expect(await screen.findByText('You don’t have access to this page')).toBeInTheDocument();
    await second.user.click(screen.getByRole('button', { name: 'Open menu' }));
    expect(screen.queryByRole('link', { name: /^SEO/ })).toBeNull();
    expect(screen.getByRole('link', { name: /^Reviews/ })).toBeInTheDocument();
  });
});

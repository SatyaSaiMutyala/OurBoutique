/// <reference types="node" />
/**
 * Interaction audit (run with AUDIT=1): renders every page, follows every link, and clicks every
 * button / radio / checkbox / tab on a fresh render, recording crashes and controls that do nothing.
 */
import { act, cleanup, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const RUN = !!process.env.AUDIT;
import { renderApp, setViewport, VIEWPORTS } from './renderApp';

const PAGES = [
  '/', '/boutiques', '/boutiques/sri-vani', '/festive', '/book', '/book/review',
  '/orders/MB1024', '/orders/MB1039', '/orders/MB1031', '/orders/MB0987',
  '/orders/MB1039/pay', '/orders/MB1024/delivered', '/orders/MB1024/confirmed',
  '/account', '/account/orders', '/account/measurements', '/account/addresses',
  '/account/rewards', '/account/payments', '/account/help', '/this-does-not-exist',
];

const ROLES = ['button', 'radio', 'checkbox', 'tab', 'switch', 'slider'] as const;

type Finding = { page: string; viewport: string; control: string; issue: string };
const findings: Finding[] = [];
const stats = { pages: 0, links: 0, controls: 0 };

const loc = () => screen.getByTestId('location').getAttribute('data-location') ?? '';
const settle = () => act(() => new Promise(r => setTimeout(r, 60)));

async function loadPage(path: string) {
  renderApp(path);
  await screen.findByTestId('location');
  // wait for lazy page chunk
  await act(() => new Promise(r => setTimeout(r, 30)));
  await screen.findByRole('main');
  for (let i = 0; i < 50 && document.querySelector('[aria-label="Loading"]'); i++) {
    await act(() => new Promise(r => setTimeout(r, 50)));
  }
}

function describeEl(el: Element) {
  const name = (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  return `${el.getAttribute('role') ?? el.tagName.toLowerCase()} "${name}"`;
}

function controls() {
  const main = screen.getByRole('main');
  const els: Element[] = [];
  for (const role of ROLES) {
    for (const el of [...document.querySelectorAll(role === 'button' ? 'button, [role="button"]' : `[role="${role}"]`)]) {
      if (role !== 'button' && el.tagName === 'BUTTON') continue;
      if (!els.includes(el)) els.push(el);
    }
  }
  for (const el of main.querySelectorAll('input[type="checkbox"], input[type="radio"]')) if (!els.includes(el)) els.push(el);
  return els.filter(el => !el.closest('header, footer, [aria-hidden="true"]') && !(el as HTMLButtonElement).disabled);
}

const unknownRoute = () => !!screen.queryByText(/^Page not found$/i);

describe.skipIf(!RUN).each([['desktop', VIEWPORTS.desktop], ['phone', VIEWPORTS.phone]] as const)('%s', (viewport, width) => {
  it.each(PAGES)('audit %s', async page => {
    setViewport(width);
    stats.pages++;
    await loadPage(page);
    if (page !== '/this-does-not-exist') expect(unknownRoute()).toBe(false);

    // ---- links: every internal href must resolve to a real page
    const hrefs = [...new Set([...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href') ?? ''))];
    cleanup();
    for (const href of hrefs) {
      stats.links++;
      if (href === '#' || href === '') {
        findings.push({ page, viewport, control: `link "${href}"`, issue: 'placeholder href' });
        continue;
      }
      if (/^(tel:|mailto:|https?:)/.test(href)) continue;
      await loadPage(href);
      if (unknownRoute()) findings.push({ page, viewport, control: `link ${href}`, issue: 'leads to 404' });
      cleanup();
    }

    // ---- controls: click each on a fresh render
    await loadPage(page);
    const count = controls().length;
    cleanup();
    for (let i = 0; i < count; i++) {
      await loadPage(page);
      const el = controls()[i];
      if (!el) continue;
      stats.controls++;
      const label = describeEl(el);
      const before = document.body.innerHTML;
      const beforeLoc = loc();
      const user = userEvent.setup();
      try {
        if (el.getAttribute('role') === 'slider') {
          (el as HTMLElement).focus();
          await user.keyboard('{ArrowLeft}');
        } else {
          await user.click(el);
        }
        await settle();
      } catch (e) {
        findings.push({ page, viewport, control: label, issue: `CRASH ${(e as Error).message.slice(0, 200)}` });
        cleanup();
        continue;
      }
      if (document.body.innerHTML === before && loc() === beforeLoc) {
        findings.push({ page, viewport, control: label, issue: 'no visible effect' });
      }
      cleanup();
    }
  });
});

it.skipIf(!RUN)('writes report', () => {
  writeFileSync(process.env.AUDIT_OUT ?? 'audit-report.json', JSON.stringify({ stats, findings }, null, 2));
});

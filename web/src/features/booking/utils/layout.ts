import { brand, fonts } from '../../../theme/tokens';

/** Shared page spacing for the booking pages (MUI spacing units). */

/** Bottom padding: design 80px; on phones extra room for the fixed CTA bar. */
export const BOOKING_PAGE_PB = { xs: 18, sm: 10 } as const;

/** Gap between the form column and the summary (design 30px). */
export const BOOKING_COLUMNS_SPACING = { xs: 2.75, md: 3.75 } as const;

/** Summary column sticks from `md` up. */
export const STICKY_SUMMARY_SX = { position: { md: 'sticky' }, top: { md: 96 } } as const;

/** Card padding: design 24px, 16px on phones. */
export const PANEL_PADDING = { xs: 2, sm: 3 } as const;

/** Section heading inside a booking card (bold Lora in plum-heading). */
export const PANEL_TITLE_SX = { m: 0, fontFamily: fonts.heading, fontSize: { xs: 22, sm: 26 }, fontWeight: 700, color: brand.heading } as const;

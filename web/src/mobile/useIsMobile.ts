import { useMediaQuery } from '@mui/material';

/** Phone & small-tablet widths (< 900px, MUI `md`): the website switches to the mobile-app UI. */
export const MOBILE_QUERY = '(max-width: 899.95px)';

export function useIsMobile() {
  return useMediaQuery(MOBILE_QUERY, { noSsr: true });
}

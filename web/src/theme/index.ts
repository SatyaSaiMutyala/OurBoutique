import { createTheme } from '@mui/material/styles';
import { colors, fonts, radii } from './tokens';

export * from './tokens';

/**
 * MUI theme built on the design tokens.
 * Breakpoints drive the 12-column Grid (GridContainer / GridItem):
 *   xs 0 · sm 600 · md 900 · lg 1200 · xl 1536
 * The design canvas is 1440px wide, i.e. the `lg` layout; smaller breakpoints
 * stack/reflow the same content.
 */
const theme = createTheme({
  palette: {
    primary: { main: colors.primary, dark: colors.primaryDeep, light: colors.primaryBright, contrastText: colors.white },
    secondary: { main: colors.accent, contrastText: colors.white },
    success: { main: colors.success },
    warning: { main: colors.star },
    error: { main: colors.heart },
    text: { primary: colors.text, secondary: colors.textMuted },
    background: { default: colors.page, paper: colors.white },
    divider: colors.border,
  },
  typography: {
    fontFamily: fonts.body,
    h1: { fontFamily: fonts.heading, fontWeight: 600, color: colors.heading },
    h2: { fontFamily: fonts.heading, fontWeight: 600 },
    h3: { fontFamily: fonts.heading, fontWeight: 600 },
    h4: { fontFamily: fonts.heading, fontWeight: 600 },
    h5: { fontFamily: fonts.heading, fontWeight: 600 },
    h6: { fontFamily: fonts.heading, fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 700 },
  },
  shape: { borderRadius: radii.md },
  breakpoints: {
    values: { xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundColor: colors.body, color: colors.text },
      },
    },
    MuiPaper: { styleOverrides: { rounded: { borderRadius: radii.card } } },
  },
});

export default theme;

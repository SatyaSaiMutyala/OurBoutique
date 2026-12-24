import { alpha, createTheme } from '@mui/material/styles';

/** Admin colours: the brand plum/magenta from the apps, on a soft blush work surface. */
export const colors = {
  plum: '#6E0A5E',
  plumDeep: '#4A0840',
  plumNight: '#2E0628',
  magenta: '#C2187E',
  heading: '#3B0A36',
  text: '#1F1420',
  muted: '#6B5A6E',
  faint: '#A796AA',
  border: '#EFE6EF',
  surface: '#FAF6F9',
  white: '#FFFFFF',
  tint: '#FCF4FD',
  pink: '#FCD9EA',
  success: '#1E8A4C',
  successBg: '#E4F4EA',
  warning: '#B07C00',
  warningBg: '#FFF3CF',
  danger: '#C62828',
  dangerBg: '#FDE8E8',
  info: '#2563A8',
  infoBg: '#DDEBFB',
  violet: '#5B45B0',
  violetBg: '#EEE8FA',
  orange: '#C2610C',
  orangeBg: '#FDEBD6',
  greyBg: '#F1ECF1',
} as const;

export const gradients = {
  /** Primary buttons — same as the website's plum pill. */
  button: `linear-gradient(180deg, #8A1477 0%, ${colors.plumDeep} 100%)`,
  sidebar: `linear-gradient(185deg, ${colors.plum} 0%, ${colors.plumDeep} 55%, ${colors.plumNight} 100%)`,
  hero: 'linear-gradient(100deg, #FCE7F1 0%, #F8D8E8 55%, #F3DDF6 100%)',
  note: 'linear-gradient(100deg, #FDF1F8 0%, #F8EDFB 100%)',
  page: 'radial-gradient(1200px 500px at 100% -10%, #FBE6F1 0%, transparent 60%), radial-gradient(900px 400px at -10% 0%, #F5EAFB 0%, transparent 55%)',
} as const;

export const shadows = {
  card: '0 1px 2px rgba(59,10,54,.04), 0 6px 20px rgba(59,10,54,.05)',
  lift: '0 2px 4px rgba(59,10,54,.05), 0 16px 34px rgba(110,10,94,.12)',
  button: '0 6px 16px rgba(110,10,94,.25)',
} as const;

export const fonts = {
  body: "'DM Sans', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  heading: "'Lora', Georgia, serif",
} as const;

export const SIDEBAR_WIDTH = 264;

const focusRing = `0 0 0 3px ${alpha(colors.magenta, 0.16)}`;

const theme = createTheme({
  palette: {
    primary: { main: colors.plum, dark: colors.plumDeep, contrastText: colors.white },
    secondary: { main: colors.magenta, contrastText: colors.white },
    success: { main: colors.success },
    warning: { main: colors.warning },
    error: { main: colors.danger },
    info: { main: colors.info },
    text: { primary: colors.text, secondary: colors.muted },
    background: { default: colors.surface, paper: colors.white },
    divider: colors.border,
    action: { hover: alpha(colors.plum, 0.04), selected: alpha(colors.plum, 0.08) },
  },
  typography: {
    fontFamily: fonts.body,
    h4: { fontFamily: fonts.heading, fontWeight: 700, fontSize: 28, color: colors.heading, letterSpacing: -0.2 },
    h5: { fontFamily: fonts.heading, fontWeight: 700, fontSize: 22, color: colors.heading },
    h6: { fontWeight: 700, fontSize: 16, color: colors.heading },
    subtitle2: { fontWeight: 700 },
    button: { textTransform: 'none', fontWeight: 700, letterSpacing: 0.1 },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundImage: gradients.page, backgroundAttachment: 'fixed', WebkitFontSmoothing: 'antialiased' },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { border: `1px solid ${colors.border}`, borderRadius: 18, boxShadow: shadows.card } },
    },
    MuiAppBar: { styleOverrides: { root: { border: 'none', borderRadius: 0, boxShadow: 'none' } } },
    MuiDrawer: { styleOverrides: { paper: { border: 'none', borderRadius: 0 } } },
    MuiDialog: {
      styleOverrides: {
        paper: { border: 'none', borderRadius: 22, boxShadow: '0 24px 60px rgba(46,6,40,.25)' },
      },
    },
    MuiBackdrop: { styleOverrides: { root: { '&:not(.MuiBackdrop-invisible)': { backgroundColor: 'rgba(46,6,40,.35)', backdropFilter: 'blur(3px)' } } } },
    MuiDialogTitle: { styleOverrides: { root: { fontFamily: fonts.heading, fontWeight: 700, fontSize: 21, color: colors.heading, paddingTop: 22 } } },
    MuiDialogActions: { styleOverrides: { root: { padding: '12px 24px 20px', gap: 8 } } },
    MuiMenu: { styleOverrides: { paper: { borderRadius: 14, boxShadow: shadows.lift } } },
    MuiPopover: { styleOverrides: { paper: { borderRadius: 14 } } },
    MuiAutocomplete: { styleOverrides: { paper: { borderRadius: 14, boxShadow: shadows.lift } } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 999,
          paddingInline: 18,
          minHeight: 38,
          transition: 'transform .12s, box-shadow .15s, background .15s',
          variants: [
            { props: { size: 'small' }, style: { minHeight: 32, paddingInline: 14 } },
            { props: { size: 'large' }, style: { minHeight: 46, paddingInline: 24, fontSize: 15.5 } },
            {
              props: { variant: 'contained', color: 'primary' },
              style: {
                background: gradients.button,
                '&:hover': { background: gradients.button, boxShadow: shadows.button, transform: 'translateY(-1px)' },
                '&:active': { transform: 'translateY(0)' },
                '&.Mui-disabled': { background: colors.greyBg },
              },
            },
            { props: { variant: 'outlined' }, style: { borderWidth: 1.5, '&:hover': { borderWidth: 1.5 } } },
            {
              props: { variant: 'outlined', color: 'primary' },
              style: { borderColor: alpha(colors.plum, 0.35), '&:hover': { borderColor: colors.plum, background: colors.tint } },
            },
          ],
        },
      },
    },
    MuiIconButton: { styleOverrides: { root: { transition: 'background .15s' } } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          backgroundColor: colors.white,
          transition: 'box-shadow .15s',
          '& .MuiOutlinedInput-notchedOutline': { borderColor: colors.border, borderWidth: 1.5 },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: alpha(colors.plum, 0.35) },
          '&.Mui-focused': { boxShadow: focusRing },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: colors.magenta, borderWidth: 1.5 },
        },
      },
    },
    MuiInputLabel: { styleOverrides: { root: { '&.Mui-focused': { color: colors.magenta } } } },
    MuiTextField: { defaultProps: { size: 'small' } },
    MuiSelect: { defaultProps: { size: 'small' } },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: colors.border },
        head: {
          fontWeight: 700,
          color: colors.muted,
          fontSize: 12,
          textTransform: 'uppercase',
          letterSpacing: 0.6,
          background: '#FCF8FC',
          borderBottom: `1px solid ${colors.border}`,
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&.MuiTableRow-hover:hover': { backgroundColor: alpha(colors.magenta, 0.035) },
          '&:last-of-type td': { borderBottom: 0 },
        },
      },
    },
    MuiTablePagination: { styleOverrides: { root: { borderTop: `1px solid ${colors.border}` } } },
    MuiChip: { styleOverrides: { root: { fontWeight: 700, borderRadius: 999 } } },
    MuiTabs: {
      styleOverrides: {
        root: { minHeight: 44 },
        indicator: { height: 3, borderRadius: 3, background: `linear-gradient(90deg, ${colors.plum}, ${colors.magenta})` },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: { textTransform: 'none', fontWeight: 700, minHeight: 44, color: colors.muted, '&.Mui-selected': { color: colors.plum } },
      },
    },
    MuiSwitch: {
      styleOverrides: {
        switchBase: { '&.Mui-checked': { color: colors.white, '& + .MuiSwitch-track': { backgroundColor: colors.magenta, opacity: 1 } } },
        track: { borderRadius: 999, backgroundColor: '#D9CBD9', opacity: 1 },
      },
    },
    MuiAlert: { styleOverrides: { root: { borderRadius: 14 } } },
    MuiTooltip: { styleOverrides: { tooltip: { backgroundColor: colors.heading, borderRadius: 8, fontSize: 12.5 } } },
    MuiSkeleton: { styleOverrides: { root: { backgroundColor: alpha(colors.plum, 0.06) } } },
    MuiListItemButton: { styleOverrides: { root: { '&.Mui-focusVisible': { backgroundColor: alpha(colors.plum, 0.08) } } } },
  },
});

export default theme;

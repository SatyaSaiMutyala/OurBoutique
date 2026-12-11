import type { CSSProperties } from 'react';
import { app } from '../../../theme';

/** Readable form width on tablets (RN FORM_MAX_WIDTH). */
export const FORM_MAX_WIDTH = 560;

/** Filled OTP box border (RN colors.borderAccent). */
export const BORDER_ACCENT = '#E7A6BE';

/** Visually hidden but announced (labels of the styled inputs). */
export const srOnly: CSSProperties = {
  position: 'absolute',
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
  border: 0,
};

/** White form band (RN styles.formCard). */
export const formCard = (paddingBottom: number): CSSProperties => ({
  background: app.colors.surface,
  padding: `26px 20px ${paddingBottom}px`,
});

/** White action band under the form (RN styles.actionCard). */
export const actionCard = (borderTop: boolean): CSSProperties => ({
  marginTop: 8,
  padding: '14px 20px',
  background: app.colors.surface,
  borderTop: borderTop ? `1px solid ${app.colors.border}` : undefined,
});

export const column: CSSProperties = { maxWidth: FORM_MAX_WIDTH, margin: '0 auto' };

export const linkButton: CSSProperties = {
  border: 'none',
  background: 'transparent',
  padding: 0,
  font: 'inherit',
  fontWeight: 700,
  color: app.colors.primary,
  cursor: 'pointer',
};

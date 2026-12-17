import type { CSSProperties } from 'react';
import { app } from '../../../theme';

/** Readable form width on tablets (RN FORM_MAX_WIDTH). */
export const FORM_MAX_WIDTH = 560;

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

export const fieldLabel: CSSProperties = {
  display: 'block',
  marginBottom: 8,
  fontFamily: app.fonts.sans,
  fontSize: 13.5,
  fontWeight: 600,
  color: app.brand.textMuted,
};

export const linkButton: CSSProperties = {
  border: 'none',
  background: 'transparent',
  padding: 0,
  font: 'inherit',
  fontWeight: 700,
  color: app.brand.magenta,
  cursor: 'pointer',
};

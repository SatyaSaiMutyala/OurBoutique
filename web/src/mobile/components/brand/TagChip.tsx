import type { ReactNode } from 'react';
import { app } from '../../theme';

/** Small pink speciality tag ("Custom Stitching"). */
export function TagChip({ children }: { children: ReactNode }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        height: 24,
        padding: '0 10px',
        borderRadius: 999,
        background: app.brand.tagBg,
        color: app.brand.tagText,
        fontFamily: app.fonts.sans,
        fontSize: 12,
        fontWeight: 500,
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </span>
  );
}

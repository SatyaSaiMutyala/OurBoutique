import type { CSSProperties, ReactNode } from 'react';
import { app } from '../theme';

export type AppScreenProps = {
  children?: ReactNode;
  /** Usually <AppHeader/>. */
  header?: ReactNode;
  /** Keep the header pinned while the page scrolls (default true, like the app). */
  stickyHeader?: boolean;
  /** Usually <StickyFooter/> — pinned to the bottom. */
  footer?: ReactNode;
  /** Centre the body in a readable column on tablets (default true). */
  constrain?: boolean;
  background?: string;
  /** Body padding (default: 16px gutter, 16px top, 24px bottom). Pass 0 for edge-to-edge. */
  padding?: CSSProperties['padding'];
  /** Vertical gap between body children. */
  gap?: number;
};

/** Page scaffold of the phone UI: header · body · footer on the app background (#F3E6EC). */
export function AppScreen({
  children,
  header,
  stickyHeader = true,
  footer,
  constrain = true,
  background = app.colors.background,
  padding = '16px 16px 24px',
  gap,
}: AppScreenProps) {
  return (
    <div style={{ minHeight: '100%', flex: 1, display: 'flex', flexDirection: 'column', background }}>
      {header ? <div style={stickyHeader ? { position: 'sticky', top: 0, zIndex: 30 } : undefined}>{header}</div> : null}
      <div
        style={{
          flex: 1,
          width: '100%',
          boxSizing: 'border-box',
          maxWidth: constrain ? app.maxWidth : undefined,
          margin: '0 auto',
          padding,
          display: gap !== undefined ? 'flex' : undefined,
          flexDirection: gap !== undefined ? 'column' : undefined,
          gap,
        }}
      >
        {children}
      </div>
      {footer}
    </div>
  );
}

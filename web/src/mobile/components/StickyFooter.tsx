import type { ReactNode } from 'react';
import { app } from '../theme';
import { AppText } from './AppText';

export type StickyFooterProps = {
  children: ReactNode;
  /** Optional summary on the left ("2 items · Sri Vani"). */
  caption?: string;
  value?: string;
};

/** Bottom action bar with upward shadow, stuck to the bottom of the viewport (the app's StickyFooter). */
export function StickyFooter({ children, caption, value }: StickyFooterProps) {
  return (
    <div
      data-testid="sticky-footer"
      style={{
        position: 'sticky',
        bottom: 0,
        zIndex: 20,
        background: app.colors.surface,
        borderTop: `1px solid ${app.colors.border}`,
        boxShadow: app.shadows.footer,
        padding: '12px 16px',
        paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 16px)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, maxWidth: app.maxWidth, margin: '0 auto' }}>
        {caption || value ? (
          <div>
            {caption ? (
              <AppText size={12} color="textMuted">
                {caption}
              </AppText>
            ) : null}
            {value ? (
              <AppText size={20} weight="bold">
                {value}
              </AppText>
            ) : null}
          </div>
        ) : null}
        <div style={{ flex: 1, minWidth: 0 }}>{children}</div>
      </div>
    </div>
  );
}

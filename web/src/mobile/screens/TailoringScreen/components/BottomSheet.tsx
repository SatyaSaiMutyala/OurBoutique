import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { IconButton } from '../../../components';
import { app } from '../../../theme';

type Props = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** Pinned action row under the scrolling content. */
  footer?: ReactNode;
};

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Modal bottom sheet of the redesign: scrim, white rounded sheet, serif title, ✕.
 * role=dialog + aria-modal, Esc / scrim close, focus moves in (and is trapped) and returns to the opener.
 */
export function BottomSheet({ open, title, onClose, children, footer }: Props) {
  const titleId = useId();
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const sheet = sheetRef.current;
    sheet?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeRef.current();
        return;
      }
      if (e.key !== 'Tab' || !sheet) return;
      const items = Array.from(sheet.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      opener?.focus?.({ preventScroll: true });
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div style={{ position: 'fixed', inset: 0, zIndex: 1300, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
      <div aria-hidden className="fade" onClick={onClose} style={{ position: 'absolute', inset: 0, background: app.colors.scrim }} />
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="fu"
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: app.maxWidth,
          margin: '0 auto',
          maxHeight: '85vh',
          display: 'flex',
          flexDirection: 'column',
          background: '#fff',
          borderRadius: '22px 22px 0 0',
          boxShadow: '0 -10px 30px rgba(59,10,54,0.18)',
          fontFamily: app.fonts.sans,
          color: app.brand.text,
        }}
      >
        <span aria-hidden style={{ alignSelf: 'center', width: 40, height: 4, borderRadius: 2, background: app.brand.divider, marginTop: 8 }} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '8px 10px 6px 18px' }}>
          <h2 id={titleId} style={{ margin: 0, fontFamily: app.fonts.serif, fontWeight: 700, fontSize: 20, color: app.brand.heading }}>
            {title}
          </h2>
          <IconButton icon="close" label="Close" variant="plain" color={app.brand.text} size={40} iconSize={22} onClick={onClose} />
        </div>
        <div style={{ overflowY: 'auto', padding: '4px 18px 14px' }}>{children}</div>
        {footer ? (
          <div
            style={{
              display: 'flex',
              gap: 10,
              padding: '12px 18px',
              paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 14px)',
              borderTop: `1px solid ${app.brand.divider}`,
            }}
          >
            {footer}
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}

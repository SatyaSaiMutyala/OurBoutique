import { useEffect, useId, useRef } from 'react';
import { Icon, type IconName } from '../../../../components/common';
import { AppButton, AppText } from '../../../components';
import { app } from '../../../theme';

type Props = {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  icon?: IconName;
  onConfirm: () => void;
  onCancel: () => void;
};

/** In-app bottom sheet confirming a destructive action (the app's ConfirmSheet) — never a browser alert. */
export function ConfirmSheet({ open, title, message, confirmLabel, cancelLabel = 'Go back', icon = 'info', onConfirm, onCancel }: Props) {
  const titleId = useId();
  const messageId = useId();
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    sheetRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCancel();
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [open, onCancel]);

  if (!open) return null;
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1200, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
      <button
        type="button"
        aria-label="Dismiss"
        className="fade"
        onClick={onCancel}
        style={{ position: 'absolute', inset: 0, border: 'none', padding: 0, margin: 0, background: app.colors.scrim, cursor: 'default' }}
      />
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={messageId}
        tabIndex={-1}
        className="sheet"
        style={{
          position: 'relative',
          background: app.colors.surface,
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          padding: '10px 16px',
          paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 16px)',
          outline: 'none',
        }}
      >
        <div style={{ maxWidth: app.maxWidth, margin: '0 auto' }}>
          <div aria-hidden style={{ margin: '0 auto', width: 40, height: 4, borderRadius: 2, background: app.colors.borderStrong }} />
          <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
            <span
              style={{
                width: 50,
                height: 50,
                flex: '0 0 50px',
                borderRadius: 16,
                background: app.colors.tintPink,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name={icon} size={24} color={app.colors.primary} strokeWidth={1.9} />
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <AppText as="h2" id={titleId} size={17} weight="bold">
                {title}
              </AppText>
              <AppText id={messageId} size={14} color="textMuted" style={{ marginTop: 4 }}>
                {message}
              </AppText>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <AppButton variant="outline" shine={false} onClick={onCancel}>
                {cancelLabel}
              </AppButton>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <AppButton onClick={onConfirm}>{confirmLabel}</AppButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

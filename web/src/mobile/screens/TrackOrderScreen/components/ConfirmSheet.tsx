import { useEffect, useId, useRef } from 'react';
import { Icon, type IconName } from '../../../../components/common';
import { AppText } from '../../../components';
import { PillButton } from '../../../components/brand';
import { app } from '../../../theme';
import { iconTile } from '../ui';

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

/** In-app bottom sheet confirming a destructive action — never a browser alert. */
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
          background: app.colors.white,
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          padding: `10px ${app.brand.gutter + 2}px`,
          paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 18px)',
          outline: 'none',
        }}
      >
        <div style={{ maxWidth: app.maxWidth, margin: '0 auto' }}>
          <div aria-hidden style={{ margin: '0 auto', width: 40, height: 4, borderRadius: 2, background: app.brand.stepLine }} />
          <div style={{ display: 'flex', gap: 14, marginTop: 18 }}>
            <span aria-hidden style={iconTile(50)}>
              <Icon name={icon} size={24} color={app.brand.plum} strokeWidth={1.9} />
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <AppText as="h2" id={titleId} family="serif" size={21} weight="bold" color={app.brand.heading}>
                {title}
              </AppText>
              <AppText id={messageId} size={14} lineHeight={20} color={app.brand.textMuted} style={{ marginTop: 4 }}>
                {message}
              </AppText>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <PillButton variant="outline" icon={null} fullWidth size="lg" onClick={onCancel}>
                {cancelLabel}
              </PillButton>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <PillButton icon={null} fullWidth size="lg" onClick={onConfirm}>
                {confirmLabel}
              </PillButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

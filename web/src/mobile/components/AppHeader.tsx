import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { app } from '../theme';
import { AppText } from './AppText';
import { IconButton } from './IconButton';

export type AppHeaderProps = {
  title?: string;
  subtitle?: string;
  /** Back chevron (default true). Goes back in history, or to `backTo` / home when there is none. */
  showBack?: boolean;
  onBack?: () => void;
  backTo?: string;
  /** Right-aligned actions (IconButtons). */
  right?: ReactNode;
  /** Replaces the default title row (e.g. Home's location row). */
  titleRow?: ReactNode;
  /** Extra content under the title row (search, stepper, stats…). */
  children?: ReactNode;
  /** Larger title used on tab roots ("My orders", "Rewards"). */
  large?: boolean;
  /** Faint circle top-right (default true). */
  decoration?: boolean;
};

/** Brand gradient header — the app's GradientHeader (160° gradient, translucent circle top-right). */
export function AppHeader({
  title,
  subtitle,
  showBack = true,
  onBack,
  backTo,
  right,
  titleRow,
  children,
  large,
  decoration = true,
}: AppHeaderProps) {
  const navigate = useNavigate();
  const goBack =
    onBack ??
    (() => {
      const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
      if (idx > 0) navigate(-1);
      else navigate(backTo ?? '/', { replace: true });
    });

  return (
    <header
      style={{
        position: 'relative',
        overflow: 'hidden',
        background: app.gradients.header,
        paddingTop: 'calc(env(safe-area-inset-top, 0px) + 6px)',
        color: app.colors.white,
      }}
    >
      {decoration && (
        <span
          aria-hidden
          style={{
            position: 'absolute',
            right: -60,
            top: -50,
            width: 200,
            height: 200,
            borderRadius: 100,
            background: app.colors.overlayFaint,
            pointerEvents: 'none',
          }}
        />
      )}
      <div style={{ position: 'relative', maxWidth: app.maxWidth, margin: '0 auto' }}>
        <div className="fade">
          {titleRow ?? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: `${large ? 6 : 2}px 16px 14px`,
                minHeight: 50,
              }}
            >
              {showBack && (
                <span style={{ marginLeft: -6 }}>
                  <IconButton icon="chevronLeft" label="Back" variant="plain" size={36} iconSize={24} strokeWidth={2.4} onClick={goBack} />
                </span>
              )}
              <div style={{ flex: 1, minWidth: 0 }}>
                {title ? (
                  <AppText as="h1" size={large ? 22 : 19} weight="bold" color="white" letterSpacing={-0.2} lines={1}>
                    {title}
                  </AppText>
                ) : null}
                {subtitle ? (
                  <AppText size={13} color="whiteMuted" lines={1} style={{ marginTop: 1 }}>
                    {subtitle}
                  </AppText>
                ) : null}
              </div>
              {right ? <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>{right}</div> : null}
            </div>
          )}
        </div>
        {children}
      </div>
    </header>
  );
}

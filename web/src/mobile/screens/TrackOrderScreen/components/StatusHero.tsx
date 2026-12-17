import type { ReactNode } from 'react';
import { Icon, type IconName } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { iconTile, TONE_BG, TONE_ICON, type BrandTone } from '../ui';

type Props = {
  tone: BrandTone;
  icon: IconName;
  eyebrow: string;
  title: string;
  message: string;
  /** Icon tile drives side to side (delivery truck). */
  driving?: boolean;
  /** Round action on the right (call partner). */
  right?: ReactNode;
  /** Progress stepper under a divider. */
  children?: ReactNode;
};

/** Soft pink / peach status card at the top of Track order: icon tile · eyebrow · serif status · message · progress. */
export function StatusHero({ tone, icon, eyebrow, title, message, driving, right, children }: Props) {
  const tile = (
    <span aria-hidden style={{ ...iconTile(48, app.colors.white), boxShadow: app.brand.cardShadow }}>
      <Icon name={icon} size={24} color={TONE_ICON[tone]} strokeWidth={1.9} />
    </span>
  );
  return (
    <section
      aria-label="Order status"
      className="fu"
      style={{
        background: TONE_BG[tone],
        border: `1px solid ${app.brand.cardBorder}`,
        borderRadius: 18,
        boxShadow: app.brand.cardShadow,
        padding: '16px 14px 14px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {driving ? (
          <span className="drive" style={{ display: 'flex' }}>
            {tile}
          </span>
        ) : (
          tile
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          <AppText size={11.5} weight="semibold" color={app.brand.magenta} letterSpacing={0.6} style={{ textTransform: 'uppercase' }}>
            {eyebrow}
          </AppText>
          <AppText as="h2" family="serif" size={20} weight="bold" color={app.brand.heading} lineHeight={25} style={{ marginTop: 1 }}>
            {title}
          </AppText>
          <AppText size={13} lineHeight={18.5} color={app.brand.textMuted} style={{ marginTop: 2 }}>
            {message}
          </AppText>
        </div>
        {right}
      </div>
      {children ? (
        <div style={{ marginTop: 14, paddingTop: 14, borderTop: `1px solid ${app.colors.white60}` }}>{children}</div>
      ) : null}
    </section>
  );
}

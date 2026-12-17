import type { ReactNode } from 'react';
import { Icon, type IconName } from '../../../components/common';
import { brand, colors } from '../../../theme/tokens';
import { lavenderCard, serifHeading } from '../shopUi';

type Props = {
  icon?: IconName;
  title: string;
  /** Heading level of the title (h1 when it is the page's only heading). */
  as?: 'h1' | 'h2';
  text: ReactNode;
  actions: ReactNode;
};

/** Centered lavender card: pink circle with a plum icon · serif title · text · pill CTAs. */
export function EmptyState({ icon = 'bag', title, as = 'h2', text, actions }: Props) {
  const H = as;
  return (
    <div className="fu" style={{ ...lavenderCard, padding: '56px 24px', textAlign: 'center' }}>
      <span
        aria-hidden
        className="pop"
        style={{
          width: 132,
          height: 132,
          margin: '0 auto',
          borderRadius: '50%',
          background: brand.heroPink,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: brand.cardShadow,
        }}
      >
        <Icon name={icon} size={60} color={brand.plum} strokeWidth={1.6} />
      </span>
      <H style={{ ...serifHeading(28), marginTop: 22 }}>{title}</H>
      <p style={{ margin: '8px auto 24px', maxWidth: 440, fontSize: 16, lineHeight: 1.55, color: colors.textMuted }}>{text}</p>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>{actions}</div>
    </div>
  );
}

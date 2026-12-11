import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon, type IconName } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { IconTile } from './IconTile';
import { buttonReset, extraColors } from './tokens';

export type MenuRowProps = {
  title: string;
  subtitle?: string;
  icon: IconName;
  /** Router path → renders a link. */
  to?: string;
  onClick?: () => void;
  /** Replaces the default chevron. */
  trailing?: ReactNode;
  /** Hairline divider above the row. */
  divider?: boolean;
  /** Red-tinted icon tile (Logout). */
  danger?: boolean;
  /** Row padding 12/16 (default). Set false when the row sits inside a padded block. */
  padded?: boolean;
  ariaLabel?: string;
};

/** Account-style row: 44px tinted icon tile · title / subtitle · chevron (or custom trailing). */
export function MenuRow({ title, subtitle, icon, to, onClick, trailing, divider, danger, padded = true, ariaLabel }: MenuRowProps) {
  const css: CSSProperties = {
    ...buttonReset,
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    width: '100%',
    boxSizing: 'border-box',
    background: app.colors.surface,
    padding: padded ? '12px 16px' : 0,
    borderTop: divider ? `1px solid ${app.colors.border}` : undefined,
    textDecoration: 'none',
  };
  const content = (
    <>
      <IconTile
        icon={icon}
        size={44}
        radius={14}
        iconSize={22}
        tint={danger ? extraColors.dangerTint : 'tintPink'}
        iconColor={danger ? 'accentDark' : 'primary'}
      />
      <span style={{ flex: 1, minWidth: 0 }}>
        <AppText as="span" size={15} weight="semibold" lines={1} style={{ display: 'block' }}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText as="span" size={12.5} color="textMuted" lines={1} style={{ display: 'block', marginTop: 2 }}>
            {subtitle}
          </AppText>
        ) : null}
      </span>
      {trailing ?? <Icon name="chevronRight" size={18} color={app.colors.textPlaceholder} strokeWidth={2} />}
    </>
  );
  if (to) {
    return (
      <Link to={to} className="press" style={css} aria-label={ariaLabel}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" className="press" style={css} onClick={onClick} aria-label={ariaLabel}>
      {content}
    </button>
  );
}

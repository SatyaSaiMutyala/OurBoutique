import type { CSSProperties } from 'react';
import { Icon, type IconName } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { bookingColors } from './tokens';

type Props = {
  icon: IconName;
  label?: string;
  ariaLabel?: string;
  onClick?: () => void;
  iconSize?: number;
  strokeWidth?: number;
  /** Gentle bounce of the icon. */
  animateIcon?: boolean;
  style?: CSSProperties;
};

/** Dashed pink outline tile for "add" / "upload" affordances. */
export function DashedTile({ icon, label, ariaLabel, onClick, iconSize = 22, strokeWidth = 2.2, animateIcon, style }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className="press"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        borderRadius: 14,
        border: `2px dashed ${bookingColors.borderDashed}`,
        background: 'transparent',
        cursor: 'pointer',
        padding: 0,
        boxSizing: 'border-box',
        WebkitTapHighlightColor: 'transparent',
        ...style,
      }}
    >
      <span className={animateIcon ? 'bounce' : undefined} style={{ display: 'flex' }}>
        <Icon name={icon} size={iconSize} color={app.colors.primary} strokeWidth={strokeWidth} />
      </span>
      {label ? (
        <AppText as="span" size={12} weight="bold" color="primary">
          {label}
        </AppText>
      ) : null}
    </button>
  );
}

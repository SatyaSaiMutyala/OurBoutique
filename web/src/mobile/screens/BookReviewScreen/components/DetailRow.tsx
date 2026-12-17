import type { ReactNode } from 'react';
import { Icon, type IconName } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';

type Props = { icon?: IconName; leading?: ReactNode; title: string; subtitle?: string };

/** Icon tile (or photo) · bold line · muted line — rows of the review cards. */
export function DetailRow({ icon, leading, title, subtitle }: Props) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '6px 0' }}>
      {leading ??
        (icon ? (
          <span
            aria-hidden
            style={{
              width: 40,
              height: 40,
              flexShrink: 0,
              borderRadius: 12,
              background: app.brand.pinkCard,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name={icon} size={20} color={app.brand.plum} strokeWidth={1.9} />
          </span>
        ) : null)}
      <div style={{ flex: 1, minWidth: 0 }}>
        <AppText size={14.5} weight="bold" color={app.brand.heading}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText size={12.5} color={app.brand.textMuted} lines={2}>
            {subtitle}
          </AppText>
        ) : null}
      </div>
    </div>
  );
}

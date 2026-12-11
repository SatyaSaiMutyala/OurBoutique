import { Icon, type IconName } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';

export type StatItem = { value: string; label: string; icon?: IconName };

/** Full-bleed white row of equal stat cells separated by hairlines (rating · distance · delivery · visit). */
export function StatsStrip({ stats, className }: { stats: StatItem[]; className?: string }) {
  return (
    <div className={className} style={{ background: app.colors.surface, borderBottom: `1px solid ${app.colors.border}` }}>
      <dl style={{ display: 'flex', margin: '0 auto', maxWidth: app.maxWidth }}>
        {stats.map((s, i) => (
          <div
            key={s.label}
            style={{
              flex: 1,
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column-reverse',
              alignItems: 'center',
              padding: '12px 2px',
              borderLeft: i > 0 ? `1px solid ${app.colors.border}` : undefined,
            }}
          >
            <AppText as="dt" size={11.5} color="textMuted" lines={1}>
              {s.label}
            </AppText>
            <dd style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 3, maxWidth: '100%' }}>
              <AppText as="span" size={15} weight="bold" lines={1}>
                {s.value}
              </AppText>
              {s.icon ? <Icon name={s.icon} size={13} color={app.colors.star} fill={app.colors.star} strokeWidth={1} /> : null}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

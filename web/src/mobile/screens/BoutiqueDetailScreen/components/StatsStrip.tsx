import { Icon, type IconName } from '../../../../components/common';
import { app } from '../../../theme';

export type StatItem = { value: string; label: string; icon?: IconName };

/** Lavender card of equal stat cells separated by hairlines (rating · distance · delivery · home visit). */
export function StatsStrip({ stats, className }: { stats: StatItem[]; className?: string }) {
  return (
    <dl
      className={className}
      style={{
        display: 'flex',
        margin: '14px 0 0',
        borderRadius: 14,
        background: app.brand.lavenderCard,
        border: `1px solid ${app.brand.cardBorder}`,
        fontFamily: app.fonts.sans,
      }}
    >
      {stats.map((s, i) => (
        <div
          key={s.label}
          style={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column-reverse',
            alignItems: 'center',
            padding: '10px 2px',
            borderLeft: i > 0 ? `1px solid ${app.brand.cardBorder}` : undefined,
          }}
        >
          <dt style={{ fontSize: 11.5, color: app.brand.textMuted, whiteSpace: 'nowrap' }}>{s.label}</dt>
          <dd style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 3, maxWidth: '100%', fontSize: 15, fontWeight: 700, color: app.brand.heading, whiteSpace: 'nowrap' }}>
            {s.value}
            {s.icon ? <Icon name={s.icon} size={13} color={app.brand.star} fill={app.brand.star} strokeWidth={1} /> : null}
          </dd>
        </div>
      ))}
    </dl>
  );
}

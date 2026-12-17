import { Icon } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { brandCard } from '../../TrackOrderScreen/ui';

type Props = { image: string; title: string; subtitle: string; deliveredBy: string };

/** Order photo · serif title · people / fabric line · "Delivered by …" pink tag. */
export function DeliveredItemCard({ image, title, subtitle, deliveredBy }: Props) {
  return (
    <div style={brandCard({ display: 'flex', gap: 12, padding: 12, background: app.brand.lavenderCard })}>
      <img
        src={image}
        alt={title}
        width={76}
        height={88}
        style={{ width: 76, height: 88, flex: '0 0 76px', borderRadius: 12, objectFit: 'cover', display: 'block' }}
      />
      <div style={{ flex: 1, minWidth: 0 }}>
        <AppText family="serif" size={18} weight="bold" color={app.brand.heading}>
          {title}
        </AppText>
        <AppText size={13} color={app.brand.textMuted} style={{ marginTop: 2 }}>
          {subtitle}
        </AppText>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            marginTop: 8,
            height: 24,
            padding: '0 10px',
            borderRadius: 999,
            background: app.brand.tagBg,
          }}
        >
          <Icon name="truck" size={13} color={app.brand.tagText} strokeWidth={2.1} />
          <AppText as="span" size={12} weight="semibold" color={app.brand.tagText}>
            {`Delivered by ${deliveredBy}`}
          </AppText>
        </span>
      </div>
    </div>
  );
}

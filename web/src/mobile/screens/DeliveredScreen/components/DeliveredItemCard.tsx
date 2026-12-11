import { Icon } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { orderColors } from '../../TrackOrderScreen/tokens';

type Props = { image: string; title: string; subtitle: string; deliveredBy: string };

/** Order photo · title · people / fabric line · "Delivered by …" pill. */
export function DeliveredItemCard({ image, title, subtitle, deliveredBy }: Props) {
  return (
    <div style={{ display: 'flex', gap: 12, padding: '14px 16px', background: app.colors.surface }}>
      <img
        src={image}
        alt={title}
        width={72}
        height={84}
        style={{ width: 72, height: 84, flex: '0 0 72px', borderRadius: 10, objectFit: 'cover', display: 'block' }}
      />
      <div style={{ flex: 1, minWidth: 0 }}>
        <AppText size={16} weight="bold">
          {title}
        </AppText>
        <AppText size={13} color="textMuted" style={{ marginTop: 2 }}>
          {subtitle}
        </AppText>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            marginTop: 6,
            padding: '4px 9px',
            borderRadius: 20,
            background: orderColors.warningTintStrong,
          }}
        >
          <Icon name="truck" size={12} color={app.colors.warning} strokeWidth={2.2} />
          <AppText as="span" size={11.5} weight="bold" color="warning">
            {`Delivered by ${deliveredBy}`}
          </AppText>
        </span>
      </div>
    </div>
  );
}

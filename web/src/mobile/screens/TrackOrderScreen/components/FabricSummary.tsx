import { Icon } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';

type Props = { photos: string[]; lines: string[]; verifiedLabel: string };

/** Fabric thumbnails + description inside the "Your fabric" card. */
export function FabricSummary({ photos, lines, verifiedLabel }: Props) {
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
      {photos.map((src, i) => (
        <img
          key={`${src}-${i}`}
          src={src}
          alt={`Fabric photo ${i + 1}`}
          width={64}
          height={64}
          style={{
            width: 64,
            height: 64,
            flex: '0 0 64px',
            borderRadius: 12,
            objectFit: 'cover',
            display: 'block',
            border: `1px solid ${app.brand.cardBorder}`,
          }}
        />
      ))}
      <div style={{ flex: 1, minWidth: 0 }}>
        {lines.map(line => (
          <AppText key={line} size={13.5} lineHeight={19.5} color={app.brand.text}>
            {line}
          </AppText>
        ))}
        <AppText size={12.5} lineHeight={19.5} weight="semibold" color="success" style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
          <Icon name="shieldCheck" size={14} color={app.colors.success} strokeWidth={2} />
          {verifiedLabel}
        </AppText>
      </div>
    </div>
  );
}

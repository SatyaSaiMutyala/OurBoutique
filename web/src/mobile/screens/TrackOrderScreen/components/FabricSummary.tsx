import { AppText } from '../../../components';

type Props = { photos: string[]; lines: string[]; verifiedLabel: string };

/** Fabric thumbnails + description inside the "Your fabric" section. */
export function FabricSummary({ photos, lines, verifiedLabel }: Props) {
  return (
    <div style={{ display: 'flex', gap: 10 }}>
      {photos.map((src, i) => (
        <img
          key={`${src}-${i}`}
          src={src}
          alt={`Fabric photo ${i + 1}`}
          width={66}
          height={66}
          style={{ width: 66, height: 66, flex: '0 0 66px', borderRadius: 10, objectFit: 'cover', display: 'block' }}
        />
      ))}
      <div style={{ flex: 1, minWidth: 0 }}>
        {lines.map(line => (
          <AppText key={line} size={13} lineHeight={19.5} color="textBody">
            {line}
          </AppText>
        ))}
        <AppText size={13} lineHeight={19.5} weight="bold" color="success">
          {verifiedLabel}
        </AppText>
      </div>
    </div>
  );
}

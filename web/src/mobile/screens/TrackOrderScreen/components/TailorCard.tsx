import { Icon } from '../../../../components/common';
import { AppText, IconButton } from '../../../components';
import { app } from '../../../theme';
import { brandCard } from '../ui';
import { Avatar } from './Avatar';

type Props = { name: string; role: string; rating?: number; avatar: string; phoneHref?: string; onChat?: () => void };

/** Tailor card: photo · name / role · chat and call buttons. */
export function TailorCard({ name, role, rating, avatar, phoneHref, onChat }: Props) {
  return (
    <div style={brandCard({ display: 'flex', alignItems: 'center', gap: 12, padding: 12, background: app.brand.lavenderCard })}>
      <Avatar src={avatar} size={52} borderColor={app.colors.white} borderWidth={2} style={{ boxShadow: app.brand.cardShadow }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <AppText size={16} weight="bold" color={app.brand.text} lines={1}>
          {name}
        </AppText>
        <AppText size={12.5} color={app.brand.textMuted} lines={1} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          {role}
          {rating ? (
            <>
              <span aria-hidden>·</span>
              <Icon name="star" size={13} color={app.brand.star} fill={app.brand.star} strokeWidth={1.4} />
              <span>{rating}</span>
            </>
          ) : null}
        </AppText>
      </div>
      {onChat ? <IconButton icon="messageCircle" variant="white" color={app.brand.plum} size={40} iconSize={18} onClick={onChat} label={`Chat with ${name}`} /> : null}
      {phoneHref ? <IconButton icon="phone" variant="white" color={app.brand.plum} size={40} iconSize={18} href={phoneHref} label={`Call ${name}`} /> : null}
    </div>
  );
}

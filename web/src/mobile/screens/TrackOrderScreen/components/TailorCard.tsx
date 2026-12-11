import { AppText, IconButton } from '../../../components';
import { app } from '../../../theme';
import { Avatar } from './Avatar';

type Props = { name: string; subtitle: string; avatar: string; onChat?: () => void };

/** White band: tailor photo · name / role · round chat button. */
export function TailorCard({ name, subtitle, avatar, onChat }: Props) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: app.colors.surface }}>
      <Avatar src={avatar} size={44} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <AppText size={15} weight="bold" lines={1}>
          {name}
        </AppText>
        <AppText size={12} color="textMuted" lines={1}>
          {subtitle}
        </AppText>
      </div>
      {onChat ? <IconButton icon="messageCircle" variant="tint" size={40} iconSize={18} onClick={onChat} label={`Chat with ${name}`} /> : null}
    </div>
  );
}

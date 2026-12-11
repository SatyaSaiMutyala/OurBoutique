import { AppText, IconButton } from '../../../components';
import { app } from '../../../theme';
import { extraColors } from './tokens';

export type ProfileHeaderProps = {
  name: string;
  phone: string;
  avatar: string;
  /** Edit button target. */
  editTo?: string;
};

/** Avatar · name / phone · edit button — the Account header's title row. */
export function ProfileHeader({ name, phone, avatar, editTo }: ProfileHeaderProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '6px 16px 20px' }}>
      <img
        src={avatar}
        alt=""
        width={62}
        height={62}
        style={{
          width: 62,
          height: 62,
          flex: '0 0 62px',
          borderRadius: '50%',
          objectFit: 'cover',
          background: app.colors.tintPink,
          border: `3px solid ${extraColors.white80}`,
          boxSizing: 'border-box',
        }}
      />
      <div style={{ flex: 1, minWidth: 0 }}>
        <AppText as="h1" size={20} weight="bold" color="white" lines={1}>
          {name}
        </AppText>
        <AppText size={13} color={extraColors.white85} lines={1}>
          {phone}
        </AppText>
      </div>
      {editTo ? <IconButton icon="edit" label="Edit profile" variant="glass" to={editTo} /> : null}
    </div>
  );
}

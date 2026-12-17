import { Link } from 'react-router-dom';
import { Icon } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { serifTitle } from './tokens';

export type ProfileHeaderProps = {
  name: string;
  phone: string;
  avatar: string;
  /** Edit button target. */
  editTo?: string;
};

/** Profile card on the pink hero tint: photo · serif name / phone · round edit button. */
export function ProfileHeader({ name, phone, avatar, editTo }: ProfileHeaderProps) {
  return (
    <section
      aria-label="Profile"
      className="fu"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: '16px 14px',
        borderRadius: 18,
        background: app.brand.heroPink,
        border: `1px solid ${app.brand.cardBorder}`,
        boxShadow: app.brand.cardShadow,
      }}
    >
      <img
        src={avatar}
        alt=""
        width={66}
        height={66}
        style={{
          width: 66,
          height: 66,
          flex: '0 0 66px',
          borderRadius: '50%',
          objectFit: 'cover',
          background: app.brand.chipTile,
          border: '3px solid #fff',
          boxShadow: app.brand.cardShadow,
          boxSizing: 'border-box',
        }}
      />
      <div style={{ flex: 1, minWidth: 0 }}>
        <h2 style={{ ...serifTitle(21), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{name}</h2>
        <AppText size={13.5} color={app.brand.textMuted} lines={1} style={{ marginTop: 3 }}>
          {phone}
        </AppText>
      </div>
      {editTo ? (
        <Link
          to={editTo}
          aria-label="Edit profile"
          className="press"
          style={{
            width: 38,
            height: 38,
            flex: '0 0 38px',
            borderRadius: 999,
            background: '#fff',
            border: `1px solid ${app.brand.cardBorder}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="edit" size={18} color={app.brand.plum} strokeWidth={2} />
        </Link>
      ) : null}
    </section>
  );
}

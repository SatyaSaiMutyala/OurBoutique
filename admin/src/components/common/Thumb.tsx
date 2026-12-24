import { Avatar } from '@mui/material';
import { initials } from '../../utils/format';

/** Square photo (dresses, boutiques) or round avatar (people) with initials when there is no photo. */
export function Thumb({ src, name, size = 40, round = false }: { src?: string; name: string; size?: number; round?: boolean }) {
  return (
    <Avatar src={src} alt={name} variant={round ? 'circular' : 'rounded'} sx={{ width: size, height: size, bgcolor: '#FCD9EA', color: 'primary.main', fontSize: size * 0.36, fontWeight: 800, borderRadius: round ? '50%' : 2.5, border: '2px solid #fff', boxShadow: '0 2px 8px rgba(59,10,54,.10)' }}>
      {initials(name)}
    </Avatar>
  );
}

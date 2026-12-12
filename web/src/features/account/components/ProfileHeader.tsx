import { Box } from '@mui/material';
import type { User } from '../../../types/models';
import { colors, fonts } from '../../../theme/tokens';
import { formatINR, formatPhone } from '../../../utils/format';

type Props = { user: User; orderCount: number; peopleCount: number };

const BAND = `linear-gradient(160deg,${colors.primaryBright} 0%,${colors.primaryDeep} 70%,${colors.wine} 100%)`;

/** Plum band: avatar · "Hi, Priya" · phone & area · three stat tiles. */
export function ProfileHeader({ user, orderCount, peopleCount }: Props) {
  const stats = [
    { value: String(orderCount), label: 'Orders' },
    { value: String(peopleCount), label: 'People measured' },
    { value: formatINR(user.rewardsBalance), label: 'Rewards' },
  ];
  return (
    <section style={{ background: BAND, color: colors.white }}>
      <Box
        className="wrap"
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: { xs: 2, sm: 2.75 },
          py: { xs: 3.5, md: 5 },
        }}
      >
        <Box
          component="img"
          src={user.avatar}
          alt={user.fullName}
          sx={{
            width: { xs: 72, sm: 100 },
            height: { xs: 72, sm: 100 },
            borderRadius: '50%',
            objectFit: 'cover',
            border: '4px solid rgba(255,255,255,0.6)',
            flexShrink: 0,
          }}
        />
        <Box sx={{ flex: { xs: '1 1 0', sm: '1 1 300px' }, minWidth: 0 }}>
          <Box
            component="h1"
            sx={{ m: 0, fontFamily: fonts.heading, fontSize: { xs: 28, sm: 36 }, fontWeight: 600, lineHeight: 1.25 }}
          >
            Hi, {user.name}
          </Box>
          <div style={{ fontSize: 15, opacity: 0.85 }}>
            {formatPhone(user.phone)} · {user.area}, {user.city}
          </div>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', width: { xs: '100%', md: 'auto' } }}>
          {stats.map(s => (
            <Box
              key={s.label}
              sx={{
                flex: { xs: '1 1 0', md: '0 0 auto' },
                minWidth: 0,
                px: { xs: 1.25, sm: 2.5 },
                py: 1.75,
                borderRadius: '16px',
                background: 'rgba(255,255,255,0.14)',
                textAlign: 'center',
              }}
            >
              <b style={{ fontSize: 24 }}>{s.value}</b>
              <div style={{ fontSize: 12.5, opacity: 0.85 }}>{s.label}</div>
            </Box>
          ))}
        </Box>
      </Box>
    </section>
  );
}

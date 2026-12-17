import { Box } from '@mui/material';
import type { User } from '../../../types/models';
import { brand, colors, fonts } from '../../../theme/tokens';
import { formatINR, formatPhone } from '../../../utils/format';

type Props = { user: User; orderCount: number; peopleCount: number; bagCount: number };

/** Pink hero band (redesign v2): avatar · serif "Hi, Priya" · phone & area · four white stat cards. */
export function ProfileHeader({ user, orderCount, peopleCount, bagCount }: Props) {
  const stats = [
    { value: String(orderCount), label: 'Orders' },
    { value: String(peopleCount), label: 'People measured' },
    { value: String(bagCount), label: 'In my bag' },
    { value: formatINR(user.rewardsBalance), label: 'Rewards' },
  ];
  return (
    <section style={{ background: brand.heroPink, borderBottom: `1px solid ${brand.cardBorder}` }}>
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
          className="pop"
          sx={{
            width: { xs: 72, sm: 104 },
            height: { xs: 72, sm: 104 },
            borderRadius: '50%',
            objectFit: 'cover',
            border: `4px solid ${colors.white}`,
            boxShadow: brand.cardShadowHover,
            flexShrink: 0,
          }}
        />
        <Box sx={{ flex: { xs: '1 1 0', sm: '1 1 300px' }, minWidth: 0 }}>
          <Box
            component="h1"
            sx={{ m: 0, fontFamily: fonts.heading, fontSize: { xs: 28, sm: 38 }, fontWeight: 700, lineHeight: 1.2, color: brand.heading }}
          >
            Hi, {user.name}
          </Box>
          <div style={{ fontSize: 15.5, color: colors.textMuted, marginTop: 4 }}>
            {formatPhone(user.phone)} · {user.area}, {user.city}
          </div>
        </Box>
        <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'flex', gap: 1.5, flexWrap: 'wrap', width: { xs: '100%', md: 'auto' } }}>
          {stats.map(s => (
            <Box
              component="li"
              key={s.label}
              sx={{
                flex: { xs: '1 1 0', md: '0 0 auto' },
                minWidth: { md: 108 },
                px: { xs: 1.25, sm: 2.25 },
                py: 1.75,
                borderRadius: '16px',
                background: colors.white,
                border: `1px solid ${brand.cardBorder}`,
                boxShadow: brand.cardShadow,
                textAlign: 'center',
              }}
            >
              <b style={{ fontSize: 24, color: brand.plum }}>{s.value}</b>
              <div style={{ fontSize: 12.5, color: colors.textMuted }}>{s.label}</div>
            </Box>
          ))}
        </Box>
      </Box>
    </section>
  );
}

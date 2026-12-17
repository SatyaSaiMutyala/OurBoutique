import { Box } from '@mui/material';
import { images } from '../../../assets/images';
import { Button } from '../../../components/common';
import { brand, colors } from '../../../theme/tokens';

/** "Questions before you pay? Meera from our team is online now." */
export function SupportChatCard({ onChat }: { onChat: () => void }) {
  return (
    <Box
      className="fu d2"
      sx={{
        display: 'flex',
        gap: 2,
        alignItems: 'center',
        flexWrap: 'wrap',
        p: { xs: '18px', sm: '18px 22px' },
        borderRadius: '18px',
        background: colors.white,
        border: `1px solid ${brand.cardBorder}`,
      }}
    >
      <img
        src={images.people.supportAgent}
        alt="Support agent"
        style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover', objectPosition: 'top' }}
      />
      <Box sx={{ flex: '1 1 200px', minWidth: 0 }}>
        <b style={{ fontSize: 16 }}>Questions before you pay?</b>
        <div style={{ fontSize: 14, color: colors.textBody }}>Meera from our team is online now.</div>
      </Box>
      <Button variant="outline" size="md" endIcon="messageCircle" onClick={onChat} style={{ height: 46 }}>
        Chat with Meera
      </Button>
    </Box>
  );
}

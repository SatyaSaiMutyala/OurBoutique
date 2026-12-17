import { images } from '../../../assets/images';
import { Button, Card } from '../../../components/common';
import { useSnackbar } from '../../../components/feedback';
import { SUPPORT } from '../../../data/account';
import { openInNewTab } from '../../../utils/contact';
import { colors } from '../../../theme/tokens';

/** "Questions before you book? Meera from our team is online now." */
export function SupportChatCard() {
  const { showInfo } = useSnackbar();
  return (
    <Card
      className="fu d3"
      sx={{ display: 'flex', gap: '16px', alignItems: 'center', p: { xs: '18px 16px', sm: '18px 22px' }, flexWrap: 'wrap' }}
    >
      <img
        src={images.people.supportAgent}
        alt="Support agent"
        style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover', objectPosition: 'top' }}
      />
      <div style={{ flex: '1 1 240px' }}>
        <b style={{ fontSize: 16 }}>Questions before you book?</b>
        <div style={{ fontSize: 14, color: colors.textBody }}>Meera from our team is online now.</div>
      </div>
      <Button
        variant="outline"
        size="md"
        endIcon="messageCircle"
        onClick={() => {
          openInNewTab(SUPPORT.whatsapp);
          showInfo('Opening WhatsApp chat with Meera');
        }}
        style={{ height: 46 }}
      >
        Chat with Meera
      </Button>
    </Card>
  );
}

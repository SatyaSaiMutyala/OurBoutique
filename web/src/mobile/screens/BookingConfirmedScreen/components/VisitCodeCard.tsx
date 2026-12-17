import { Icon } from '../../../../components/common';
import { AppText, IconButton } from '../../../components';
import { app } from '../../../theme';
import { bookingColors } from '../../BookScreen/components/tokens';

type Props = { code: string; caption?: string; onCopy?: () => void };

/** Dark plum card with the tailor visit code and a copy action. */
export function VisitCodeCard({ code, caption = 'Share this visit code only with your tailor', onCopy }: Props) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: '14px 8px 14px 16px',
        borderRadius: 16,
        background: app.gradients.visitCode,
        boxShadow: app.brand.cardShadow,
      }}
    >
      <Icon name="shieldCheck" size={28} color={bookingColors.pinkGlow} strokeWidth={1.8} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <AppText size={12} color="white" style={{ opacity: 0.85 }}>
          {caption}
        </AppText>
        <AppText size={24} weight="bold" color="white" letterSpacing={6} lines={1}>
          {code}
        </AppText>
      </div>
      {onCopy ? <IconButton icon="copy" label="Copy code" variant="plain" size={36} iconSize={20} onClick={onCopy} /> : null}
    </div>
  );
}

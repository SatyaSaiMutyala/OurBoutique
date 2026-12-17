import { Icon } from '../../../../components/common';
import { AppText, IconButton } from '../../../components';
import { app } from '../../../theme';
import { iconTile } from '../ui';

type Props = { code: string; caption?: string; onCopy?: () => void };

/** Pink card with the tailor visit code (dashed magenta outline) and a copy action. */
export function VisitCodeCard({ code, caption = 'Share this visit code only with your tailor', onCopy }: Props) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '12px 10px 12px 14px',
        borderRadius: 16,
        background: app.brand.pinkCard,
        border: `1.5px dashed ${app.colors.borderDashed}`,
      }}
    >
      <span aria-hidden style={iconTile(42, app.colors.white)}>
        <Icon name="shieldCheck" size={22} color={app.brand.magenta} strokeWidth={1.9} />
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <AppText size={12.5} color={app.brand.textMuted}>
          {caption}
        </AppText>
        <AppText size={24} weight="bold" color={app.brand.plum} letterSpacing={6} lines={1}>
          {code}
        </AppText>
      </div>
      {onCopy ? <IconButton icon="copy" variant="white" color={app.brand.plum} size={40} iconSize={18} onClick={onCopy} label="Copy code" /> : null}
    </div>
  );
}

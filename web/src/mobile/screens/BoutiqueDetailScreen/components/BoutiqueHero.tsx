import { AppText, IconButton } from '../../../components';
import { app } from '../../../theme';

type Props = {
  image: string;
  title: string;
  subtitle: string;
  saved: boolean;
  onBack: () => void;
  onToggleSave: () => void;
  onShare: () => void;
};

/** Design: 182px photo below the status bar with a dark scrim, glass actions and the boutique name (h1). */
export function BoutiqueHero({ image, title, subtitle, saved, onBack, onToggleSave, onShare }: Props) {
  return (
    <div
      style={{
        position: 'relative',
        overflow: 'hidden',
        height: 'calc(env(safe-area-inset-top, 0px) + 182px)',
      }}
    >
      <img
        src={image}
        alt={`Inside ${title}`}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
      />
      <span aria-hidden style={{ position: 'absolute', inset: 0, background: app.gradients.heroScrim, pointerEvents: 'none' }} />

      <div
        style={{
          position: 'relative',
          height: '100%',
          boxSizing: 'border-box',
          maxWidth: app.maxWidth,
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          paddingTop: 'calc(env(safe-area-inset-top, 0px) + 2px)',
          paddingBottom: 14,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 12px' }}>
          <IconButton icon="chevronLeft" label="Back" onClick={onBack} />
          <div style={{ display: 'flex', gap: 8 }}>
            <IconButton
              icon="heart"
              label={saved ? 'Remove from saved' : 'Save'}
              color={saved ? app.colors.accent : app.colors.white}
              onClick={onToggleSave}
            />
            <IconButton icon="send" label="Share" onClick={onShare} />
          </div>
        </div>

        <div className="fu" style={{ padding: '0 16px' }}>
          <AppText as="h1" size={23} weight="bold" color="white" lines={1}>
            {title}
          </AppText>
          <AppText size={13} color="white" lines={1} style={{ opacity: 0.9 }}>
            {subtitle}
          </AppText>
        </div>
      </div>
    </div>
  );
}

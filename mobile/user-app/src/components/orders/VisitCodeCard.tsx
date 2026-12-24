import { View } from 'react-native';
import { brand, colors, createStyles } from '../../theme';
import { AppText, IconButton, IconTile } from '../common';

export type VisitCodeCardProps = { code: string; caption?: string; onCopy?: () => void };

/** Pink card with the tailor visit code (dashed magenta outline) and a copy action. */
export function VisitCodeCard({ code, caption = 'Share this visit code only with your tailor', onCopy }: VisitCodeCardProps) {
  const styles = useStyles();
  return (
    <View style={styles.root}>
      <IconTile icon="shieldCheck" size={42} radius={13} iconSize={22} tint="white" iconColor={brand.magenta} />
      <View style={styles.text}>
        <AppText size={12.5} color={brand.textMuted}>
          {caption}
        </AppText>
        <AppText size={24} weight="bold" color={brand.plum} letterSpacing={6} numberOfLines={1} adjustsFontSizeToFit>
          {code}
        </AppText>
      </View>
      {onCopy ? <IconButton icon="copy" variant="white" color={brand.plum} size={40} iconSize={18} onPress={onCopy} accessibilityLabel="Copy code" /> : null}
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(12),
    paddingVertical: s(12),
    paddingLeft: s(14),
    paddingRight: s(10),
    borderRadius: s(16),
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.borderDashed,
    backgroundColor: brand.pinkCard,
  },
  text: { flex: 1, minWidth: 0 },
}));

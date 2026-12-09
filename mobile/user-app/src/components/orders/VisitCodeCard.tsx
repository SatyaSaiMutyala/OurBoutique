import { View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText, GradientView, Icon, IconButton } from '../common';

/** Soft pink shield stroke on the dark visit-code band (design #FFD7E8). */
const SHIELD_PINK = colors.pinkGlow;

export type VisitCodeCardProps = {
  code: string;
  caption?: string;
  onCopy?: () => void;
  style?: StyleProp<ViewStyle>;
};

/** Dark plum band with the tailor visit code and a copy action. */
export function VisitCodeCard({
  code,
  caption = 'Share this visit code only with your tailor',
  onCopy,
  style,
}: VisitCodeCardProps) {
  const styles = useStyles();
  return (
    <GradientView gradient="visitCode" style={[styles.root, style]}>
      <Icon name="shieldCheck" size={28} color={SHIELD_PINK} strokeWidth={1.8} />
      <View style={styles.text}>
        <AppText size={12} color="white" style={styles.caption}>
          {caption}
        </AppText>
        <AppText size={24} weight="bold" color="white" letterSpacing={6} numberOfLines={1} adjustsFontSizeToFit>
          {code}
        </AppText>
      </View>
      {onCopy ? (
        <IconButton icon="copy" variant="plain" size={36} iconSize={20} onPress={onCopy} accessibilityLabel="Copy code" />
      ) : null}
    </GradientView>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { flexDirection: 'row', alignItems: 'center', gap: s(14), paddingVertical: s(14), paddingLeft: s(16), paddingRight: s(8) },
  text: { flex: 1 },
  caption: { opacity: 0.85 },
}));

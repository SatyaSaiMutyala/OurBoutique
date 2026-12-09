import { Image, View, type ImageSourcePropType } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, GradientView, IconButton } from '../../../components/common';
import { FadeInUp } from '../../../components/animations';
import { ResponsiveContainer } from '../../../components/layout';
import { useResponsive } from '../../../hooks/useResponsive';
import { createStyles } from '../../../theme';

type Props = {
  image: ImageSourcePropType;
  title: string;
  subtitle: string;
  saved: boolean;
  onBack: () => void;
  onToggleSave: () => void;
  onShare: () => void;
};

/** Design: 230px photo (incl. 48px status bar) with a dark scrim, glass actions and the boutique name. */
const DESIGN_HEIGHT_BELOW_STATUS_BAR = 182;
/** Keeps the cover from turning into a huge banner on tablets / landscape. */
const MAX_PHOTO_HEIGHT = 280;

export function BoutiqueHero({ image, title, subtitle, saved, onBack, onToggleSave, onShare }: Props) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { s } = useResponsive();
  const height = insets.top + Math.min(s(DESIGN_HEIGHT_BELOW_STATUS_BAR), MAX_PHOTO_HEIGHT);

  return (
    <View style={[styles.root, { height }]}>
      <Image source={image} style={styles.fill} resizeMode="cover" accessibilityLabel={`Inside ${title}`} />
      <GradientView gradient="heroScrim" style={styles.fill} pointerEvents="none" />

      <ResponsiveContainer style={[styles.content, { paddingTop: insets.top + s(2) }]}>
        <View style={styles.actions}>
          <IconButton icon="chevronLeft" accessibilityLabel="Back" onPress={onBack} />
          <View style={styles.right}>
            <IconButton
              icon="heart"
              accessibilityLabel={saved ? 'Remove from saved' : 'Save'}
              color={saved ? 'accent' : 'white'}
              onPress={onToggleSave}
            />
            <IconButton icon="send" accessibilityLabel="Share" onPress={onShare} />
          </View>
        </View>

        <FadeInUp style={styles.titles}>
          <AppText size={23} weight="bold" color="white" numberOfLines={1}>
            {title}
          </AppText>
          <AppText size={13} color="white" numberOfLines={1} style={styles.subtitle}>
            {subtitle}
          </AppText>
        </FadeInUp>
      </ResponsiveContainer>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { overflow: 'hidden' },
  fill: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%' },
  content: { flex: 1, justifyContent: 'space-between', paddingBottom: s(14) },
  actions: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: s(12) },
  right: { flexDirection: 'row', gap: s(8) },
  titles: { paddingHorizontal: s(16) },
  subtitle: { opacity: 0.9 },
}));

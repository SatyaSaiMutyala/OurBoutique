import { Image, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, createStyles, type GradientDef } from '../../../theme';
import { AppText, Avatar, GradientView, Icon, PressableScale } from '../../../components/common';
import { FadeInUp } from '../../../components/animations';
import { ResponsiveContainer } from '../../../components/layout';
import { VerifiedBadge } from '../../../components/store';
import { images } from '../../../assets/images';
import type { Partner } from '../../../types/models';

/** linear-gradient(180deg, rgba(102,12,51,0.6), rgba(102,12,51,0.92)) */
const HERO_SCRIM: GradientDef = { colors: [colors.storeScrimTop, colors.storeScrimBottom], angle: 180 };

export type StoreHeroProps = {
  partner: Partner;
  onEdit: () => void;
};

/** Shop photo hero with brand scrim: avatar · boutique name · owner · Verified partner · edit. */
export function StoreHero({ partner, onEdit }: StoreHeroProps) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  // Design: 200px including a 48px status bar → keep 152px of content below the real inset.
  const height = Math.max(styles.minHeight.height, insets.top + styles.bodyHeight.height);

  return (
    <View style={[styles.hero, { height }]}>
      <Image source={images.shop.inside} style={StyleSheet.absoluteFill} resizeMode="cover" accessibilityIgnoresInvertColors />
      <GradientView gradient={HERO_SCRIM} style={StyleSheet.absoluteFill} pointerEvents="none" />
      <View style={styles.bottom}>
        <ResponsiveContainer>
          <FadeInUp style={styles.row}>
            <Avatar source={partner.avatar} size={58} borderColor={colors.white80} borderWidth={3} />
            <View style={styles.info}>
              <AppText size={19} weight="bold" color="white" numberOfLines={1}>
                {partner.boutiqueName}
              </AppText>
              <AppText size={12.5} color="white85" numberOfLines={1}>
                {`${partner.ownerName} · since ${partner.since}`}
              </AppText>
              <View style={styles.badge}>
                <VerifiedBadge />
              </View>
            </View>
            <PressableScale style={styles.edit} onPress={onEdit} accessibilityLabel="Edit store">
              <Icon name="edit" size={20} color="white" strokeWidth={2} />
            </PressableScale>
          </FadeInUp>
        </ResponsiveContainer>
      </View>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  minHeight: { height: s(200) },
  bodyHeight: { height: s(152) },
  hero: { overflow: 'hidden', backgroundColor: colors.primaryDeep },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: s(16) },
  row: { flexDirection: 'row', alignItems: 'center', gap: s(12), paddingHorizontal: s(16) },
  info: { flex: 1, minWidth: 0 },
  badge: { marginTop: s(4) },
  edit: {
    width: s(38),
    height: s(38),
    borderRadius: s(19),
    backgroundColor: colors.overlayLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));

import { Image, View, type ImageSourcePropType } from 'react-native';
import { AppText, IconTile, type IconName } from '../../../components/common';
import { brand, createStyles } from '../../../theme';

type Props = { icon: IconName; photo?: ImageSourcePropType; title: string; subtitle?: string };

/** Icon tile (or photo) · bold line · muted line — rows of the review cards. */
export function DetailRow({ icon, photo, title, subtitle }: Props) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      {photo ? (
        <Image source={photo} style={styles.photo} resizeMode="cover" accessibilityLabel="Reference photo" />
      ) : (
        <IconTile icon={icon} size={40} radius={12} iconSize={20} tint={brand.pinkCard} iconColor={brand.plum} />
      )}
      <View style={styles.text}>
        <AppText size={14.5} weight="bold" color={brand.heading}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText size={12.5} color={brand.textMuted} numberOfLines={2}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: s(12), paddingVertical: s(6) },
  photo: { width: s(40), height: s(48), borderRadius: s(10) },
  text: { flex: 1, minWidth: 0 },
}));

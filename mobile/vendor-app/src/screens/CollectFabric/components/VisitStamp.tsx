import { View } from 'react-native';
import { colors, createStyles } from '../../../theme';
import { AppText, Icon } from '../../../components/common';
import { FadeInUp } from '../../../components/animations';
import { ResponsiveContainer } from '../../../components/layout';

type Props = { visitCode: string; tailorId: string; time: string };

/** "Visit TV1024 ✓ · Tailor ID TLR2456 · 4:30 PM" proof strip. */
export function VisitStamp({ visitCode, tailorId, time }: Props) {
  const styles = useStyles();
  return (
    <FadeInUp index={3} style={styles.root}>
      <ResponsiveContainer style={styles.row}>
        <Icon name="shieldCheck" size={22} color="white" fill="accentDark" strokeWidth={2} />
        <View style={styles.text}>
          <AppText size={13}>
            <AppText size={13} weight="bold">{`Visit ${visitCode} ✓`}</AppText>
            {` · Tailor ID ${tailorId} · ${time}`}
          </AppText>
        </View>
      </ResponsiveContainer>
    </FadeInUp>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { marginTop: s(8), backgroundColor: colors.ordStampTint, paddingVertical: s(12), paddingHorizontal: s(16) },
  row: { flexDirection: 'row', alignItems: 'center', gap: s(12) },
  text: { flex: 1 },
}));

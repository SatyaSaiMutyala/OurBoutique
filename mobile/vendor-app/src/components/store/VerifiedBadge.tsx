import { View } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText, Icon } from '../common';

/** Green "Verified partner" pill with a shield-check icon. */
export function VerifiedBadge({ label = 'Verified partner' }: { label?: string }) {
  const styles = useStyles();
  return (
    <View style={styles.pill}>
      <Icon name="shieldCheck" size={14} color="verifiedText" strokeWidth={2.2} />
      <AppText size={10.5} weight="bold" color="verifiedText" numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  pill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(4),
    paddingVertical: s(4),
    paddingHorizontal: s(9),
    borderRadius: s(20),
    backgroundColor: colors.verifiedTint,
  },
}));

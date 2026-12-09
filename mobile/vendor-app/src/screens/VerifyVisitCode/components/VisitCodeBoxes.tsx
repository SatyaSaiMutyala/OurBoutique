import { View } from 'react-native';
import { colors, createStyles } from '../../../theme';
import { AppText } from '../../../components/common';

type Props = { prefix: string; value: string; length: number; matched: boolean };

/** "TV" + four digit boxes; active box outlined in brand, all green once the code matches. */
export function VisitCodeBoxes({ prefix, value, length, matched }: Props) {
  const styles = useStyles();
  return (
    <View style={styles.row} accessible accessibilityLabel={`Visit code ${prefix} ${value.split('').join(' ') || 'empty'}`}>
      <AppText size={26} weight="bold" color="textMuted">
        {prefix}
      </AppText>
      {Array.from({ length }, (_, i) => {
        const digit = value[i] ?? '';
        const border = matched ? colors.success : i === value.length ? colors.primary : colors.borderStrong;
        return (
          <View key={i} style={[styles.box, { borderColor: border, backgroundColor: digit ? colors.surfaceSelected : colors.white }]}>
            <AppText size={26} weight="bold">
              {digit}
            </AppText>
          </View>
        );
      })}
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: s(8), marginTop: s(16) },
  box: { width: s(52), height: s(58), borderRadius: s(12), borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
}));

import { View } from 'react-native';
import { AppText, PressableScale } from '../../../components/common';
import { colors, createStyles } from '../../../theme';

export type StageState = 'done' | 'current' | 'todo';

type Props = {
  label: string;
  sub: string;
  state: StageState;
  onPress: () => void;
};

const MARK: Record<StageState, string> = { done: '✓', current: '●', todo: '' };

/** One selectable row of "Current stage" (design 14): ✓ done · ● current · empty upcoming. */
export function StageRow({ label, sub, state, onPress }: Props) {
  const styles = useStyles();
  const markerStyle = state === 'done' ? styles.done : state === 'current' ? styles.current : styles.todo;
  return (
    <PressableScale
      onPress={onPress}
      activeScale={0.99}
      accessibilityRole="radio"
      accessibilityLabel={`${label}, ${state === 'done' ? 'done' : state === 'current' ? 'current stage' : 'upcoming'}`}
      accessibilityState={{ selected: state === 'current' }}
      style={[styles.row, state === 'current' && styles.rowSelected]}
    >
      <View style={[styles.marker, markerStyle]}>
        <AppText size={13} weight="extrabold" color="white">
          {MARK[state]}
        </AppText>
      </View>
      <View style={styles.text}>
        <AppText size={15} weight="bold" color={state === 'todo' ? 'textMuted' : 'text'}>
          {label}
        </AppText>
        <AppText size={12} color="textMuted">
          {sub}
        </AppText>
      </View>
    </PressableScale>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(14),
    paddingVertical: s(12),
    paddingHorizontal: s(16),
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  rowSelected: { backgroundColor: colors.surfaceSelected },
  marker: { width: s(26), height: s(26), borderRadius: s(13), borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  done: { backgroundColor: colors.success, borderColor: colors.success },
  current: { backgroundColor: colors.primary, borderColor: colors.primary },
  todo: { backgroundColor: colors.white, borderColor: colors.borderMuted },
  text: { flex: 1 },
}));

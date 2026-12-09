import { View } from 'react-native';
import { colors, createStyles } from '../../../theme';
import { useResponsive } from '../../../hooks/useResponsive';
import { AppText, Icon } from '../../../components/common';
import { PingRing, PopIn } from '../../../components/animations';
import type { ApprovedNextStep } from '../../../data/onboarding';

export type NextStepItemProps = { step: ApprovedNextStep; last?: boolean };

/** Timeline entry: green check (done) / pinging accent ring (current) / hollow circle (upcoming). */
export function NextStepItem({ step, last }: NextStepItemProps) {
  const styles = useStyles();
  const { s } = useResponsive();
  const upcoming = step.status === 'upcoming';

  return (
    <View style={styles.row}>
      {!last && <View style={[styles.connector, step.status === 'done' ? styles.connectorDone : styles.connectorTodo]} />}
      {step.status === 'done' ? (
        <PopIn style={[styles.dot, styles.done]}>
          <Icon name="check" size={12} color="white" strokeWidth={3} />
        </PopIn>
      ) : step.status === 'current' ? (
        <View style={styles.dot}>
          <PingRing color={colors.accentRing} radius={s(11)} />
          <View style={[styles.dot, styles.current]} />
        </View>
      ) : (
        <View style={[styles.dot, styles.upcoming]} />
      )}
      <View style={styles.text}>
        <AppText size={14.5} weight={upcoming ? 'medium' : 'bold'} color={upcoming ? 'textMuted' : 'text'}>
          {step.title}
        </AppText>
        <AppText size={12} color="textMuted">
          {step.subtitle}
        </AppText>
      </View>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: { flexDirection: 'row', gap: s(14), paddingBottom: s(16) },
  connector: { position: 'absolute', left: s(10), top: s(24), bottom: -s(2), width: 2 },
  connectorDone: { backgroundColor: colors.success },
  connectorTodo: { backgroundColor: colors.timelineTrack },
  dot: { width: s(22), height: s(22), borderRadius: s(11), alignItems: 'center', justifyContent: 'center' },
  done: { backgroundColor: colors.success },
  current: { backgroundColor: colors.white, borderWidth: s(5), borderColor: colors.accent },
  upcoming: { backgroundColor: colors.white, borderWidth: 2, borderColor: colors.borderMuted },
  text: { flex: 1 },
}));

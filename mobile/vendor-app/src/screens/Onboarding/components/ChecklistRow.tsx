import { View } from 'react-native';
import { colors, createStyles } from '../../../theme';
import { AppText, Icon, IconTile, PressableScale } from '../../../components/common';
import { StatusPill } from '../../../components/onboarding';
import type { ChecklistStatus, ChecklistStep } from '../../../data/onboarding';

const TILE: Record<ChecklistStatus, { tint: string; icon: string }> = {
  done: { tint: colors.successTint, icon: colors.success },
  current: { tint: colors.tintPink, icon: colors.primary },
  pending: { tint: colors.onbTileNeutral, icon: colors.textMuted },
};

const STATUS_LABEL: Record<ChecklistStatus, string> = { done: 'done', current: 'continue', pending: 'not started' };

export type ChecklistRowProps = { step: ChecklistStep; divider?: boolean; onPress: () => void };

/** One setup step: tinted icon tile · title/subtitle · Done pill / Continue pill / chevron. */
export function ChecklistRow({ step, divider, onPress }: ChecklistRowProps) {
  const styles = useStyles();
  const tile = TILE[step.status];
  return (
    <PressableScale
      onPress={onPress}
      activeScale={0.99}
      accessibilityLabel={`${step.title}, ${STATUS_LABEL[step.status]}`}
      style={[styles.row, divider && styles.divider]}
    >
      <IconTile icon={step.icon} size={44} radius={14} iconSize={22} tint={tile.tint} iconColor={tile.icon} />
      <View style={styles.text}>
        <AppText size={15} weight="semibold" numberOfLines={1}>
          {step.title}
        </AppText>
        <AppText size={12.5} color="textMuted" numberOfLines={1} style={styles.subtitle}>
          {step.subtitle}
        </AppText>
      </View>
      {step.status === 'done' ? (
        <StatusPill label="Done" />
      ) : step.status === 'current' ? (
        <StatusPill label="Continue" tone="brand" />
      ) : (
        <Icon name="chevronRight" size={18} color="textPlaceholder" strokeWidth={2} />
      )}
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
    backgroundColor: colors.surface,
  },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  text: { flex: 1, minWidth: 0 },
  subtitle: { marginTop: s(2) },
}));

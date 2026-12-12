import { useRef } from 'react';
import { View, type TextInputInstance } from 'react-native';
import { colors, createStyles } from '../../../theme';
import { AppText, Avatar, TextField } from '../../../components/common';
import { ResponsiveGrid } from '../../../components/layout';
import { MEASUREMENT_FIELDS } from '../../../contract';
import { MEASUREMENT_COUNT, filledCount, isDraftComplete, stepInches, type MeasurementDraft } from '../../../utils';
import type { OrderItem } from '../../../types/models';
import { MeasurementInput } from './MeasurementInput';

type Props = {
  item: OrderItem;
  index: number;
  draft: MeasurementDraft;
  onChange: (draft: MeasurementDraft) => void;
};

/** One person measured at the visit: editable name, completion chip and all 8 fields (inches). */
export function PersonMeasurementCard({ item, index, draft, onChange }: Props) {
  const styles = useStyles();
  const inputs = useRef<(TextInputInstance | null)[]>([]);
  const filled = filledCount(draft);
  const complete = isDraftComplete(draft);
  const name = draft.person.trim() || `Person ${index + 1}`;

  const setValue = (i: number, text: string) => onChange({ ...draft, values: draft.values.map((v, j) => (j === i ? text : v)) });

  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <Avatar source={item.personAvatar} size={40} />
        <View style={styles.grow}>
          <AppText size={12} color="textMuted">
            {`${item.name} · measuring`}
          </AppText>
          <TextField
            value={draft.person}
            onChangeText={person => onChange({ ...draft, person })}
            placeholder="Name"
            autoCapitalize="words"
            autoCorrect={false}
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => inputs.current[0]?.focus()}
            maxLength={30}
            accessibilityLabel={`Person ${index + 1} name`}
            style={styles.name}
          />
        </View>
        <View
          style={[styles.chip, complete ? styles.chipDone : styles.chipTodo]}
          accessible
          accessibilityLabel={complete ? `${name} complete` : `${name} ${filled} of ${MEASUREMENT_COUNT} filled`}
        >
          <AppText size={12} weight="bold" color={complete ? 'success' : 'primary'}>
            {complete ? '✓ Complete' : `${filled}/${MEASUREMENT_COUNT} filled`}
          </AppText>
        </View>
      </View>

      <ResponsiveGrid columns={{ phone: 2, tablet: 4 }} gap={10} rowGap={12}>
        {MEASUREMENT_FIELDS.map((label, i) => (
          <MeasurementInput
            key={label}
            ref={el => {
              inputs.current[i] = el;
            }}
            label={label}
            person={name}
            value={draft.values[i] ?? ''}
            onChange={text => setValue(i, text)}
            onStep={dir => setValue(i, stepInches(draft.values[i] ?? '', dir, i))}
            onSubmit={() => inputs.current[i + 1]?.focus()}
            last={i === MEASUREMENT_FIELDS.length - 1}
          />
        ))}
      </ResponsiveGrid>
    </View>
  );
}

const useStyles = createStyles(({ s, fs }) => ({
  card: {
    gap: s(14),
    paddingVertical: s(14),
    paddingHorizontal: s(16),
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: s(12) },
  grow: { flex: 1, gap: s(4) },
  name: { height: s(40), fontSize: fs(15) },
  chip: { paddingVertical: s(5), paddingHorizontal: s(10), borderRadius: s(14) },
  chipDone: { backgroundColor: colors.successTint },
  chipTodo: { backgroundColor: colors.tintPink },
}));

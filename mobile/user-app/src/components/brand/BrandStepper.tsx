import { Fragment } from 'react';
import { View } from 'react-native';
import { brand, createStyles } from '../../theme';
import { AppText } from '../common/AppText';

/** Steps of the tailoring flow (Tailoring list → design → appointment). */
export const TAILOR_STEPS = ['Select Tailor', 'Choose Design', 'Book Appointment'];

/** Numbered steps joined by lines (1 Select Tailor — 2 Choose Design — 3 Book Appointment). */
export function BrandStepper({ steps, active }: { steps: string[]; active: number }) {
  const styles = useStyles();
  return (
    <View style={styles.row} accessible accessibilityLabel={`Step ${active + 1} of ${steps.length}: ${steps[active] ?? ''}`}>
      {steps.map((label, i) => {
        const current = i === active;
        const on = i <= active;
        return (
          <Fragment key={label}>
            {i > 0 ? <View style={[styles.line, on && styles.lineOn]} /> : null}
            <View style={styles.step}>
              <View style={[styles.dot, on && styles.dotOn]}>
                <AppText size={14} weight="semibold" color="white" maxFontSizeMultiplier={1}>
                  {i < active ? '✓' : i + 1}
                </AppText>
              </View>
              <AppText size={13} weight={current ? 'semibold' : 'regular'} color={current ? brand.plum : brand.text} align="center" numberOfLines={1} maxFontSizeMultiplier={1.1}>
                {label}
              </AppText>
            </View>
          </Fragment>
        );
      })}
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: s(4) },
  line: { flex: 1, height: 2, marginTop: s(15), borderRadius: 2, backgroundColor: brand.stepLine },
  lineOn: { backgroundColor: brand.stepLineOn },
  step: { alignItems: 'center', gap: s(6), maxWidth: s(124) },
  dot: { width: s(30), height: s(30), borderRadius: s(15), backgroundColor: brand.stepIdle, alignItems: 'center', justifyContent: 'center' },
  dotOn: { backgroundColor: brand.plum },
}));

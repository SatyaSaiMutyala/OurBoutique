import type { ReactNode } from 'react';
import { View } from 'react-native';
import { SORT_OPTIONS, STYLE_NAMES, type BoutiqueFilters } from '../../data/boutiqueFilters';
import { brand, createStyles } from '../../theme';
import { BottomSheet, PillButton } from '../brand';
import { AppText } from '../common';
import { OptionPill } from './OptionPill';

type Props = {
  open: boolean;
  onClose: () => void;
  filters: BoutiqueFilters;
  update: (patch: Partial<BoutiqueFilters>) => void;
  onClear: () => void;
  /** Number of matching tailors / boutiques ("Show 4 tailors"). */
  resultCount: number;
  noun: string;
  /** Style and offer toggles too (Boutiques tab — Tailoring has the category tiles). */
  showStyles?: boolean;
};

function Group({ title, children }: { title: string; children: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.group}>
      <AppText size={15} weight="bold" color={brand.heading} style={styles.legend}>
        {title}
      </AppText>
      <View style={styles.pills}>{children}</View>
    </View>
  );
}

/** "Filters" bottom sheet: sort, quick filters and optional styles. */
export function FilterSheet({ open, onClose, filters, update, onClear, resultCount, noun, showStyles }: Props) {
  const styles = useStyles();
  const toggleStyle = (id: string) =>
    update({ styles: filters.styles.includes(id) ? filters.styles.filter(x => x !== id) : [...filters.styles, id] });
  return (
    <BottomSheet
      open={open}
      title="Filters"
      onClose={onClose}
      footer={
        <>
          <PillButton title="Clear all" variant="outline" icon={null} onPress={onClear} />
          <PillButton title={`Show ${resultCount} ${noun}${resultCount === 1 ? '' : 's'}`} icon={null} onPress={onClose} style={styles.show} />
        </>
      }
    >
      <Group title="Sort by">
        {SORT_OPTIONS.map(o => (
          <OptionPill key={o.id} radio label={o.label} selected={filters.sort === o.id} onPress={() => update({ sort: o.id })} />
        ))}
      </Group>
      <Group title="Quick filters">
        <OptionPill label="Fastrack 24 hrs" selected={filters.fastrack} onPress={() => update({ fastrack: !filters.fastrack })} />
        <OptionPill label="Home visit today" selected={filters.visitToday} onPress={() => update({ visitToday: !filters.visitToday })} />
        <OptionPill label="Rating 4.5+" selected={filters.topRated} onPress={() => update({ topRated: !filters.topRated })} />
        {showStyles ? <OptionPill label="Offers" selected={filters.offers} onPress={() => update({ offers: !filters.offers })} /> : null}
      </Group>
      {showStyles ? (
        <Group title="Style">
          {Object.entries(STYLE_NAMES).map(([id, label]) => (
            <OptionPill key={id} label={label} selected={filters.styles.includes(id)} onPress={() => toggleStyle(id)} />
          ))}
        </Group>
      ) : null}
    </BottomSheet>
  );
}

const useStyles = createStyles(({ s }) => ({
  group: { marginBottom: s(16) },
  legend: { marginBottom: s(10) },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: s(8) },
  show: { flex: 1 },
}));

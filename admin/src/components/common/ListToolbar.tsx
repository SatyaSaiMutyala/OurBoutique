import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { Button, InputAdornment, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import type { ListParams } from '../../utils/list';

export type FilterDef = { name: string; label: string; options: { value: string; label: string }[] };

type Props = {
  params: ListParams;
  set: (patch: Record<string, string | number | undefined>) => void;
  clear: () => void;
  active: boolean;
  total: number;
  searchPlaceholder: string;
  filters?: FilterDef[];
  /** Show the From / To date filter. */
  dates?: boolean;
  /** "orders" → "12 orders" */
  noun: string;
};

/** Search waits this long after the last key press, so typing doesn't fire a request per letter. */
const SEARCH_DELAY_MS = 300;

export function ListToolbar({ params, set, clear, active, total, searchPlaceholder, filters = [], dates = false, noun }: Props) {
  const [text, setText] = useState(params.search);
  // Keep the box in step when the URL changes (Clear, back button).
  const [synced, setSynced] = useState(params.search);
  if (synced !== params.search) {
    setSynced(params.search);
    setText(params.search);
  }
  useEffect(() => {
    if (text === params.search) return;
    const t = setTimeout(() => set({ search: text.trim() }), SEARCH_DELAY_MS);
    return () => clearTimeout(t);
  }, [text, params.search, set]);

  return (
    <Stack spacing={1.5} sx={{ mb: 2 }}>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} sx={{ alignItems: { md: 'center' }, flexWrap: 'wrap', rowGap: 1.5 }}>
        <TextField
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder={searchPlaceholder}
          sx={{ minWidth: { md: 300 }, flex: { md: '1 1 300px' }, bgcolor: 'background.paper' }}
          slotProps={{ htmlInput: { 'aria-label': 'Search' }, input: { startAdornment: <InputAdornment position="start"><SearchRoundedIcon fontSize="small" /></InputAdornment> } }}
        />
        {filters.map(f => (
          <TextField
            key={f.name}
            select
            label={f.label}
            value={params.filters[f.name] ?? ''}
            onChange={e => set({ [f.name]: e.target.value })}
            sx={{ minWidth: 170, bgcolor: 'background.paper' }}
          >
            <MenuItem value="">All</MenuItem>
            {f.options.map(o => (
              <MenuItem key={o.value} value={o.value}>
                {o.label}
              </MenuItem>
            ))}
          </TextField>
        ))}
        {dates && (
          <>
            <TextField type="date" label="From" value={params.from} onChange={e => set({ from: e.target.value })} slotProps={{ inputLabel: { shrink: true } }} sx={{ bgcolor: 'background.paper' }} />
            <TextField type="date" label="To" value={params.to} onChange={e => set({ to: e.target.value })} slotProps={{ inputLabel: { shrink: true } }} sx={{ bgcolor: 'background.paper' }} />
          </>
        )}
        {active && (
          <Button onClick={clear} color="inherit">
            Clear filters
          </Button>
        )}
      </Stack>
      <Typography variant="body2" color="text.secondary">
        {total} {noun}
        {active ? ' match your filters' : ''}
      </Typography>
    </Stack>
  );
}

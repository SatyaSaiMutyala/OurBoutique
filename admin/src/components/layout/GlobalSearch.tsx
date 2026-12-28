import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { Autocomplete, InputAdornment, TextField, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '../../store/hooks';
import { matchesSearch } from '../../utils/list';
import { itemsLabel } from '../../utils/orders';

type Hit = { group: string; label: string; sub: string; to: string };

const MAX_PER_GROUP = 5;

/** One search box for everything: customers, boutiques, tailoring orders, dress orders, dresses. */
export function GlobalSearch() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const phone = useMediaQuery(useTheme().breakpoints.down('sm'));
  const customers = useAppSelector(s => s.customers);
  const boutiques = useAppSelector(s => s.boutiques);
  const orders = useAppSelector(s => s.orders);

  const hits = useMemo<Hit[]>(() => {
    const q = query.trim();
    if (q.length < 2) return [];
    const take = (group: string, list: Hit[]) => list.slice(0, MAX_PER_GROUP).map(h => ({ ...h, group }));
    return [
      ...take('Customers', customers.filter(c => matchesSearch(q, [c.name, c.phone, c.area, c.email])).map(c => ({ group: '', label: c.name, sub: c.phone, to: `/customers/${c.id}` }))),
      ...take('Boutiques', boutiques.filter(b => matchesSearch(q, [b.name, b.owner, b.phone, b.area])).map(b => ({ group: '', label: b.name, sub: `${b.owner} · ${b.area}`, to: `/boutiques/${b.id}` }))),
      ...take('Tailoring orders', orders.filter(o => matchesSearch(q, [o.id, o.customerName, itemsLabel(o), o.visit.code])).map(o => ({ group: '', label: o.id, sub: `${o.customerName} · ${itemsLabel(o)}`, to: `/orders/${o.id}` }))),
      // Dresses and dress orders live on the server: these open their lists already searched, with no call from here.
      ...(/^so\d+$/i.test(q) ? [{ group: 'Dress orders', label: q.toUpperCase(), sub: 'Open this dress order', to: `/dress-orders/${q.toUpperCase()}` }] : []),
      { group: 'Dress orders', label: `Search dress orders for “${q}”`, sub: 'Order number, customer or dress', to: `/dress-orders?search=${encodeURIComponent(q)}` },
      { group: 'Dresses', label: `Search dresses for “${q}”`, sub: 'Name or fabric', to: `/dresses?search=${encodeURIComponent(q)}` },
    ];
  }, [query, customers, boutiques, orders]);

  return (
    <Autocomplete<Hit, false, false, true>
      freeSolo
      options={hits}
      groupBy={h => h.group}
      filterOptions={x => x}
      getOptionLabel={h => (typeof h === 'string' ? h : h.label)}
      inputValue={query}
      onInputChange={(_, v) => setQuery(v)}
      onChange={(_, v) => {
        if (v && typeof v !== 'string') {
          navigate(v.to);
          setQuery('');
        }
      }}
      noOptionsText={query.trim().length < 2 ? 'Type at least 2 letters' : 'No matches'}
      renderOption={(props, h) => {
        const { key, ...rest } = props as typeof props & { key: string };
        return (
          <li key={key} {...rest}>
            <div>
              <div style={{ fontWeight: 700 }}>{h.label}</div>
              <div style={{ fontSize: 12.5, opacity: 0.7 }}>{h.sub}</div>
            </div>
          </li>
        );
      }}
      sx={{ flex: { xs: 1, sm: '0 1 440px' }, minWidth: 0, '& .MuiOutlinedInput-root': { borderRadius: 999, pl: 1.5 } }}
      renderInput={params => (
        <TextField
          {...params}
          placeholder={phone ? 'Search…' : 'Search customers, boutiques, orders, dresses…'}
          aria-label="Search everything"
          slotProps={{
            ...params.slotProps,
            input: { ...params.slotProps.input, startAdornment: <InputAdornment position="start"><SearchRoundedIcon fontSize="small" sx={{ color: 'secondary.main' }} /></InputAdornment> },
          }}
        />
      )}
    />
  );
}

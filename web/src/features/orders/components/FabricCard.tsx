import { Box } from '@mui/material';
import { colors } from '../../../theme/tokens';
import type { Order } from '../../../types/models';
import { OrderCard } from './OrderCard';

type Fabric = NonNullable<Order['fabric']>;

/** "Fabric collected by your tailor" — photos + Type / Colour / Quantity / Visit code ✓. */
export function FabricCard({ fabric, visitCode }: { fabric: Fabric; visitCode: string }) {
  const rows: [string, string][] = [
    ['Type', fabric.type],
    ['Colour', fabric.colour],
    ['Quantity', fabric.quantity],
  ];
  return (
    <OrderCard className="fu d2" title="Fabric collected by your tailor" gap={16}>
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        {fabric.photos.map((src, i) => (
          <Box
            key={src}
            component="img"
            src={src}
            alt={`${fabric.type} fabric photo ${i + 1}`}
            sx={{
              width: { xs: 'calc(50% - 8px)', sm: 150 },
              maxWidth: 150,
              aspectRatio: '1',
              height: 'auto',
              borderRadius: '18px',
              objectFit: 'cover',
              display: 'block',
            }}
          />
        ))}
        <Box
          component="dl"
          sx={{
            flex: '1 1 220px',
            m: 0,
            display: 'grid',
            gridTemplateColumns: '110px 1fr',
            rowGap: '10px',
            fontSize: 15,
            alignContent: 'start',
            '& dd': { m: 0, fontWeight: 700 },
          }}
        >
          {rows.map(([label, value]) => (
            <Box key={label} sx={{ display: 'contents' }}>
              <dt style={{ color: colors.textMuted }}>{label}</dt>
              <dd>{value}</dd>
            </Box>
          ))}
          <dt style={{ color: colors.textMuted }}>Visit code</dt>
          <dd style={{ color: colors.success }}>{visitCode} ✓</dd>
        </Box>
      </Box>
    </OrderCard>
  );
}

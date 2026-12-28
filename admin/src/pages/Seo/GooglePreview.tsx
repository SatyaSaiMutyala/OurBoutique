import { Box, Typography } from '@mui/material';
import { SEO_LIMITS } from '../../contract';

/** Roughly how the page shows in Google: the address, the blue title (cut where Google cuts it), the text. */
export function GooglePreview({ title, description, url, hidden = false }: { title: string; description: string; url: string; hidden?: boolean }) {
  const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
  return (
    <Box data-testid="google-preview" sx={{ p: 1.75, borderRadius: 2, border: 1, borderColor: 'divider', bgcolor: '#fff', opacity: hidden ? 0.55 : 1 }}>
      <Typography variant="caption" sx={{ color: '#202124', display: 'block', overflowWrap: 'anywhere' }}>
        {url}
      </Typography>
      <Typography sx={{ color: '#1a0dab', fontSize: 18, lineHeight: 1.3, my: 0.25, overflowWrap: 'anywhere' }}>{cut(title, SEO_LIMITS.title + 5)}</Typography>
      <Typography variant="body2" sx={{ color: '#4d5156', overflowWrap: 'anywhere' }}>
        {cut(description, SEO_LIMITS.description)}
      </Typography>
      {hidden && (
        <Typography variant="caption" color="error" sx={{ display: 'block', mt: 0.5, fontWeight: 700 }}>
          Kept out of Google
        </Typography>
      )}
    </Box>
  );
}

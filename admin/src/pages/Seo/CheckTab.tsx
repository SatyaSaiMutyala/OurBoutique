import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import ErrorRoundedIcon from '@mui/icons-material/ErrorRounded';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import { Box, Button, Grid, Link, Stack, Typography } from '@mui/material';
import { useSeoCheckQuery, type SeoIssue } from '../../api';
import { SectionCard, StatCard } from '../../components/common';
import { PageLoader } from '../../components/layout/PageLoader';

const AREA_TAB: Record<SeoIssue['area'], string> = { general: 'general', pages: 'pages', boutiques: 'boutiques', dresses: 'dresses', redirects: 'redirects' };
const AREA_LABEL: Record<SeoIssue['area'], string> = { general: 'Website', pages: 'Pages', boutiques: 'Boutiques', dresses: 'Dresses', redirects: 'Redirects' };

function Icon({ level }: { level: SeoIssue['level'] }) {
  if (level === 'error') return <ErrorRoundedIcon color="error" fontSize="small" />;
  if (level === 'warning') return <WarningAmberRoundedIcon color="warning" fontSize="small" />;
  return <CheckCircleRoundedIcon color="success" fontSize="small" />;
}

/** What to fix for Google, most important first. Loaded when the tab opens or “Check again” is pressed. */
export function CheckTab({ onOpen }: { onOpen: (tab: string) => void }) {
  const check = useSeoCheckQuery(undefined, { refetchOnMountOrArgChange: true });
  if (!check.data) {
    return check.isError ? (
      <SectionCard title="We couldn’t run the SEO check">
        <Typography color="text.secondary" sx={{ mb: 2 }}>Please check the connection and try again.</Typography>
        <Button variant="contained" onClick={() => void check.refetch()}>Try again</Button>
      </SectionCard>
    ) : (
      <PageLoader kind="statsBody" />
    );
  }
  const { issues, errors, warnings, sitemapUrl, robotsUrl } = check.data;
  return (
    <Stack spacing={3}>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <StatCard label="To fix" value={String(errors)} hint={errors ? 'Stops pages showing well in Google' : 'Nothing blocking Google'} />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <StatCard label="Worth improving" value={String(warnings)} hint="Better titles, photos and tools" />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <StatCard label="Sitemap" value={sitemapUrl ? 'Ready' : 'Not yet'} hint={sitemapUrl ? 'Send it in Google Search Console' : 'Add the website address first'} />
        </Grid>
      </Grid>
      <SectionCard
        title="SEO check"
        subtitle="Fix the red ones first."
        action={
          <Button variant="outlined" loading={check.isFetching} onClick={() => void check.refetch()}>
            Check again
          </Button>
        }
      >
        <Stack divider={<Box sx={{ borderBottom: 1, borderColor: 'divider' }} />}>
          {issues.length === 0 && <Typography color="text.secondary">Everything looks good.</Typography>}
          {issues.map((i, n) => (
            <Stack key={n} direction="row" spacing={1.5} sx={{ py: 1.25, alignItems: 'flex-start' }}>
              <Box sx={{ pt: 0.25 }}><Icon level={i.level} /></Box>
              <Typography variant="body2" sx={{ flex: 1 }}>{i.text}</Typography>
              {i.level !== 'ok' && (
                <Button size="small" onClick={() => onOpen(AREA_TAB[i.area])} sx={{ flexShrink: 0 }}>
                  {AREA_LABEL[i.area]}
                </Button>
              )}
            </Stack>
          ))}
        </Stack>
        {sitemapUrl && robotsUrl && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            <Link href={sitemapUrl} target="_blank" rel="noreferrer">sitemap.xml</Link> · <Link href={robotsUrl} target="_blank" rel="noreferrer">robots.txt</Link>
          </Typography>
        )}
      </SectionCard>
    </Stack>
  );
}

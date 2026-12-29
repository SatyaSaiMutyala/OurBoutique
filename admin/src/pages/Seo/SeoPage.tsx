import { Button, Tab, Tabs, Typography } from '@mui/material';
import { useSearchParams } from 'react-router-dom';
import { useGetSeoQuery } from '../../api';
import { HelpNote, PageHeader, SectionCard } from '../../components/common';
import { PageLoader } from '../../components/layout/PageLoader';
import { CheckTab } from './CheckTab';
import { GeneralTab } from './GeneralTab';
import { ItemsTab } from './ItemsTab';
import { PagesTab } from './PagesTab';
import { RedirectsTab } from './RedirectsTab';

const TABS = ['check', 'general', 'pages', 'boutiques', 'dresses', 'redirects'] as const;
type TabId = (typeof TABS)[number];
const TAB_LABEL: Record<TabId, string> = { check: 'SEO check', general: 'Website & Google tools', pages: 'Pages', boutiques: 'Boutiques', dresses: 'Dresses', redirects: 'Redirects' };

/** Admin → SEO: what Google, WhatsApp and Facebook show for the website. */
export default function SeoPage() {
  const [sp, setSp] = useSearchParams();
  const tab: TabId = (TABS as readonly string[]).includes(sp.get('tab') ?? '') ? (sp.get('tab') as TabId) : 'check';
  const seo = useGetSeoQuery(undefined, { refetchOnMountOrArgChange: true });
  // Changing tab starts that tab's list fresh (no search carried over).
  const open = (t: string) => setSp(t === 'check' ? {} : { tab: t }, { replace: true });
  const config = seo.data;

  return (
    <>
      <PageHeader title="SEO" subtitle="How the website shows in Google and in links shared on WhatsApp and Facebook." />
      <HelpNote>Titles and descriptions apply to the website straight away. Google picks them up the next time it visits (usually a few days); “Request indexing” in Search Console makes it sooner.</HelpNote>
      <Tabs value={tab} onChange={(_, v: TabId) => open(v)} variant="scrollable" sx={{ mb: 2.5, borderBottom: 1, borderColor: 'divider' }}>
        {TABS.map(t => <Tab key={t} value={t} label={TAB_LABEL[t]} />)}
      </Tabs>
      {tab === 'check' ? (
        <CheckTab onOpen={open} />
      ) : tab === 'redirects' ? (
        <RedirectsTab />
      ) : !config ? (
        seo.isError ? (
          <SectionCard title="We couldn’t load the SEO settings">
            <Typography color="text.secondary" sx={{ mb: 2 }}>Please check the connection and try again.</Typography>
            <Button variant="contained" onClick={() => void seo.refetch()}>Try again</Button>
          </SectionCard>
        ) : (
          <PageLoader kind="formBody" />
        )
      ) : (
        <>
          {tab === 'general' && <GeneralTab config={config} />}
          {tab === 'pages' && <PagesTab config={config} />}
          {tab === 'boutiques' && <ItemsTab key="boutiques" kind="boutiques" config={config} />}
          {tab === 'dresses' && <ItemsTab key="dresses" kind="dresses" config={config} />}
        </>
      )}
    </>
  );
}

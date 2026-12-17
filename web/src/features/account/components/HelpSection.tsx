import { useId, useState } from 'react';
import { Box } from '@mui/material';
import { Card, Icon, type IconName } from '../../../components/common';
import { GridContainer, GridItem } from '../../../components/layout';
import { HELP_FAQS, SUPPORT, type Faq } from '../../../data/account';
import { brand, colors } from '../../../theme/tokens';
import { Panel } from './Panel';
import { cardTitle } from './panelStyles';

function FaqItem({ faq, open, onToggle }: { faq: Faq; open: boolean; onToggle: () => void }) {
  const id = useId();
  return (
    <li style={{ borderBottom: `1px solid ${brand.divider}` }}>
      <h3 style={{ margin: 0 }}>
        <Box
          component="button"
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={onToggle}
          sx={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            px: { xs: 2, sm: 2.75 },
            py: 2,
            border: 'none',
            background: open ? brand.lavenderCard : 'transparent',
            color: colors.text,
            fontSize: 15.5,
            fontWeight: 700,
            textAlign: 'left',
            cursor: 'pointer',
            transition: 'background .2s ease',
            '&:hover': { background: brand.lavenderCard },
          }}
        >
          <span style={{ flex: 1 }}>{faq.q}</span>
          <Icon
            name="chevronDown"
            size={18}
            color={brand.magenta}
            style={{ transition: 'transform .25s ease', transform: open ? 'rotate(180deg)' : 'none' }}
          />
        </Box>
      </h3>
      <Box
        id={id}
        role="region"
        hidden={!open}
        className="fade"
        sx={{ px: { xs: 2, sm: 2.75 }, pb: 2, background: brand.lavenderCard, fontSize: 14.5, lineHeight: 1.6, color: colors.textBody }}
      >
        {faq.a}
      </Box>
    </li>
  );
}

type Contact = { icon: IconName; title: string; sub: string; href?: string; onClick?: () => void; tint: string; tone: string };

/** /account/help — FAQ accordion + WhatsApp / Call / Email cards. */
export function HelpSection() {
  const [open, setOpen] = useState<number | null>(0);

  const contacts: Contact[] = [
    {
      icon: 'messageCircle',
      title: 'Chat on WhatsApp',
      sub: 'Replies in about 2 mins',
      href: SUPPORT.whatsapp,
      tint: colors.successTint,
      tone: colors.success,
    },
    { icon: 'phone', title: 'Call us', sub: SUPPORT.phoneLabel, href: `tel:${SUPPORT.phone}`, tint: brand.pinkCard, tone: brand.plum },
    { icon: 'send', title: 'Email', sub: SUPPORT.email, href: `mailto:${SUPPORT.email}`, tint: colors.violetTint, tone: colors.violet },
  ];

  const cardSx = {
    display: 'flex',
    alignItems: 'center',
    gap: 1.5,
    width: '100%',
    height: '100%',
    p: 2,
    borderRadius: '18px',
    border: `1px solid ${brand.cardBorder}`,
    boxShadow: brand.cardShadow,
    background: colors.white,
    color: colors.text,
    textAlign: 'left',
    cursor: 'pointer',
    textDecoration: 'none',
    font: 'inherit',
    '&:hover': { color: colors.text },
  } as const;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.75 }}>
      <Panel title="Frequently asked questions" className="fu d1">
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {HELP_FAQS.map((f, i) => (
            <FaqItem key={f.q} faq={f} open={open === i} onToggle={() => setOpen(o => (o === i ? null : i))} />
          ))}
        </ul>
      </Panel>
      <Card tint className="fu d2" sx={{ p: { xs: 2, sm: 2.75 } }}>
        <h2 style={cardTitle(20)}>Still need help?</h2>
        <p style={{ margin: '4px 0 16px', fontSize: 14, color: colors.textMuted }}>We’re here 8 AM – 10 PM, all days.</p>
        <GridContainer spacing={1.5}>
          {contacts.map(c => {
            const content = (
              <>
                <span
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    background: c.tint,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon name={c.icon} size={20} color={c.tone} />
                </span>
                <span style={{ minWidth: 0 }}>
                  <b style={{ display: 'block', fontSize: 15 }}>{c.title}</b>
                  <span style={{ display: 'block', fontSize: 13, color: colors.textMuted, overflowWrap: 'anywhere' }}>{c.sub}</span>
                </span>
              </>
            );
            return (
              <GridItem key={c.title} size={{ xs: 12, lg: 4 }}>
                {c.href ? (
                  <Box
                    component="a"
                    href={c.href}
                    className="lift"
                    sx={cardSx}
                    {...(c.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  >
                    {content}
                  </Box>
                ) : (
                  <Box component="button" type="button" onClick={c.onClick} className="lift" sx={cardSx}>
                    {content}
                  </Box>
                )}
              </GridItem>
            );
          })}
        </GridContainer>
      </Card>
    </Box>
  );
}

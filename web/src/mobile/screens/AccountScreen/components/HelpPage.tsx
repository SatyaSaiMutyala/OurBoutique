import { useId, useState, type CSSProperties } from 'react';
import { Icon, type IconName } from '../../../../components/common';
import { useSnackbar } from '../../../../components/feedback';
import { HELP_FAQS, SUPPORT, type Faq } from '../../../../data/account';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { AppSection } from './AppSection';
import { IconTile } from './IconTile';
import { SectionScreen } from './SectionScreen';
import { buttonReset, extraColors } from './tokens';

function FaqItem({ faq, open, onToggle, divider }: { faq: Faq; open: boolean; onToggle: () => void; divider: boolean }) {
  const id = useId();
  return (
    <li style={{ borderTop: divider ? `1px solid ${app.colors.border}` : undefined }}>
      <h3 style={{ margin: 0 }}>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={onToggle}
          style={{
            ...buttonReset,
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '14px 16px',
            background: open ? app.colors.surfaceSelected : app.colors.surface,
            fontFamily: app.fonts.sans,
            fontSize: 14.5,
            fontWeight: 700,
            lineHeight: 1.35,
            color: app.colors.text,
            textAlign: 'left',
          }}
        >
          <span style={{ flex: 1 }}>{faq.q}</span>
          <Icon
            name="chevronDown"
            size={18}
            color={app.colors.primary}
            style={{ transition: 'transform .25s ease', transform: open ? 'rotate(180deg)' : 'none' }}
          />
        </button>
      </h3>
      <div id={id} role="region" hidden={!open} className="fade" style={{ padding: '0 16px 14px', background: app.colors.surfaceSelected }}>
        <AppText size={13.5} color="textBody" lineHeight={20}>
          {faq.a}
        </AppText>
      </div>
    </li>
  );
}

type Contact = { icon: IconName; title: string; sub: string; href?: string; onClick?: () => void; tint: string; tone: string };

/** /account/help — FAQ accordion + WhatsApp / Call / Email rows. */
export function HelpPage() {
  const { showInfo } = useSnackbar();
  const [open, setOpen] = useState<number | null>(0);

  const contacts: Contact[] = [
    {
      icon: 'messageCircle',
      title: 'Chat on WhatsApp',
      sub: 'Replies in about 2 mins',
      onClick: () => showInfo('Connecting you to our WhatsApp support…'),
      tint: app.colors.successTint,
      tone: app.colors.success,
    },
    { icon: 'phone', title: 'Call us', sub: SUPPORT.phoneLabel, href: `tel:${SUPPORT.phone}`, tint: app.colors.tintPink, tone: app.colors.primary },
    { icon: 'send', title: 'Email', sub: SUPPORT.email, href: `mailto:${SUPPORT.email}`, tint: app.colors.tintLavender, tone: extraColors.violet },
  ];

  const rowStyle = (divider: boolean): CSSProperties => ({
    ...buttonReset,
    width: '100%',
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    padding: '12px 16px',
    background: app.colors.surface,
    borderTop: divider ? `1px solid ${app.colors.border}` : undefined,
    textDecoration: 'none',
  });

  return (
    <SectionScreen title="Help & support" subtitle="24×7 chat · 8 AM – 10 PM calls">
      <AppSection title="Contact us" first padded={false} animateIndex={1}>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {contacts.map((c, i) => {
            const content = (
              <>
                <IconTile icon={c.icon} size={44} radius={14} iconSize={22} tint={c.tint} iconColor={c.tone} />
                <span style={{ flex: 1, minWidth: 0 }}>
                  <AppText as="span" size={15} weight="semibold" lines={1} style={{ display: 'block' }}>
                    {c.title}
                  </AppText>
                  <AppText as="span" size={12.5} color="textMuted" lines={1} style={{ display: 'block', marginTop: 2 }}>
                    {c.sub}
                  </AppText>
                </span>
                <Icon name="chevronRight" size={18} color={app.colors.textPlaceholder} strokeWidth={2} />
              </>
            );
            return (
              <li key={c.title}>
                {c.href ? (
                  <a href={c.href} className="press" style={rowStyle(i > 0)}>
                    {content}
                  </a>
                ) : (
                  <button type="button" onClick={c.onClick} className="press" style={rowStyle(i > 0)}>
                    {content}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </AppSection>
      <AppSection title="Frequently asked questions" padded={false} animateIndex={2}>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {HELP_FAQS.map((f, i) => (
            <FaqItem key={f.q} faq={f} divider={i > 0} open={open === i} onToggle={() => setOpen(o => (o === i ? null : i))} />
          ))}
        </ul>
      </AppSection>
    </SectionScreen>
  );
}

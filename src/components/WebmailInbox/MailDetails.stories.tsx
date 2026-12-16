import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import styled, { ThemeProvider } from 'styled-components';
import { Card } from '../Card';
import { getTheme, type ThemeMode } from '../../theme/getTheme';
import {
  schemeCssFor,
  THEME_SCHEME_IDS,
  THEME_SCHEMES,
  type ThemeSchemeId,
} from '../../theme/schemes';
import { useGlobals } from 'storybook/preview-api';
import { storyAppearance } from '../../../.storybook/storyScheme';

const schemes = THEME_SCHEME_IDS;
type Scheme = ThemeSchemeId;

const Panel = styled.section`
  box-sizing: border-box;
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  font-size: 14px;
  line-height: 1.45;
  color: var(--text-color);
  background: var(--background-color);
  --muted: color-mix(in srgb, var(--light-text) 50%, var(--text-color));
  --tint: color-mix(in srgb, currentColor 10%, transparent);
  padding: clamp(12px, 3vw, 32px);
  * { box-sizing: border-box; }
  h2 { font-size: 17px; margin: 0 0 14px; }
  .inbox {
    display: grid;
    grid-template-columns: 244px minmax(0, 1fr);
    background: var(--card-background);
    border: 1px solid var(--border-color);
    border-radius: 12px;
    overflow: hidden;
  }
  aside, article { min-width: 0; padding: 16px; }
  aside { border-right: 1px solid var(--border-color); }
  button, summary { cursor: pointer; color: inherit; font: inherit; }
  button { background: transparent; border: none; padding: 0; text-align: left; }
  button:focus-visible, summary:focus-visible { outline: 2px solid currentColor; outline-offset: 1px; }
  .folder, .meta, .line { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .folder { height: 32px; padding: 0 8px; border-radius: 6px; margin-bottom: 4px; }
  .active, .folder:hover { background: rgba(var(--accent-rgb), .12); }
  summary { list-style: none; display: grid; place-items: center; width: 24px; height: 24px; border-radius: 6px; }
  summary::-webkit-details-marker { display: none; }
  summary:hover, details[open] summary, .file:hover { background: var(--tint); }
  details { position: relative; }
  details div {
    position: absolute; z-index: 1; right: 0; top: 28px;
    background: var(--card-background); border: 1px solid var(--border-color);
    padding: 10px; border-radius: 8px; white-space: nowrap;
  }
  .offer {
    margin-top: 30px; background: var(--card-background); border-color: var(--border-color);
    box-shadow: none; color: var(--text-color);
  }
  small { display: block; margin-top: 4px; line-height: 1.45; color: var(--muted); font-size: 13px; }
  .meta { justify-content: start; flex-wrap: wrap; gap: 4px 18px; overflow-wrap: anywhere; }
  .line { margin: 8px 0; }
  .to { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .to[aria-expanded=true] { white-space: normal; overflow-wrap: anywhere; }
  .to:hover { text-decoration: underline; }
  .toggle {
    display: inline-flex; align-items: center; gap: 6px; flex: none;
    min-height: 32px; padding: 0 4px; border-radius: 5px; font-size: 13px; font-weight: 600;
  }
  .toggle:hover { background: var(--tint); }
  .toggle[aria-expanded=true] svg:last-child { transform: rotate(180deg); }
  @media (pointer: coarse) { .toggle { min-height: 44px; } }
  b, .size { color: var(--muted); font-weight: 600; }
  .files { display: flex; flex-wrap: wrap; gap: 8px; }
  .filename { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 260px; }
  .size { flex: none; }
  .file { max-width: 100%; min-width: 0; display: flex; gap: 8px; align-items: center; padding: 6px 10px;
    border: 1px solid var(--border-color); border-radius: 8px; font-weight: 600;
    background: color-mix(in srgb, var(--text-color) 4%, var(--card-background)); }
  .size { font-size: 13px; }
  @media (pointer: coarse) { .folder { height: 44px; } summary { width: 34px; height: 34px; } }
  @media (max-width: 680px) {
    .inbox { grid-template-columns: minmax(0, 1fr); }
    aside { border: none; border-bottom: 1px solid var(--border-color); }
    .offer { margin-top: 12px; }
    .filename { max-width: 180px; }
    .file { width: 100%; justify-content: space-between; }
  }
`;

const samples = [
  ['eml-1.eml', '311 B'], ['Brief.pdf', '86 KB'], ['Budget.xlsx', '32 KB'],
  ['December quarterly planning notes and revisions.docx', '148 KB'],
  ['Cover.png', '1.2 MB'], ['Slides.pptx', '6 MB'], ['Timeline.pdf', '91 KB'],
  ['Logo.svg', '9 KB'], ['Data.csv', '41 KB'], ['Notes.txt', '2 KB'],
  ['Meeting.ics', '1 KB'], ['Assets.zip', '12 MB'],
];

function MailDetails({ scheme, mode, many = false }: { scheme: Scheme; mode: ThemeMode; many?: boolean }) {
  const attachments = many ? samples : samples.slice(0, 1);
  const [full, setFull] = useState(false);
  const [files, setFiles] = useState(true);
  const [selected, setSelected] = useState<string>();
  const theme = getTheme(scheme, mode);
  const css = { ...schemeCssFor(scheme, mode) };
  if (mode === 'dark' && !THEME_SCHEMES[scheme].darkVars) {
    delete css['--text-color'];
    delete css['--light-text'];
    delete css['--background-color'];
    delete css['--card-background'];
    delete css['--border-color'];
  }
  const vars = {
    '--text-color': theme.colors.text.primary,
    '--light-text': theme.colors.text.secondary,
    '--background-color': theme.colors.background,
    '--card-background': theme.colors.surface,
    '--border-color': theme.colors.border,
    ...css,
  } as React.CSSProperties;
  return (
    <ThemeProvider theme={theme}>
      <Panel style={vars}>
        <h2>{THEME_SCHEMES[scheme].label} · {mode === 'dark' ? 'Dark' : 'Light'}</h2>
        <div className="inbox">
          <aside>
            <div className="folder active">
              <strong>Inbox</strong>
              <details>
                <summary aria-label="Inbox actions">•••</summary>
                <div>Mark all as read</div>
              </details>
            </div>
            <div className="folder">Drafts</div>
            <div className="folder">Sent</div>
            <Card padding="sm" className="offer">
              <strong>25 GB on Plus</strong>
              <small>More room for mail, calendar, and contacts.</small>
            </Card>
          </aside>
          <article>
            <h2>Delivery status notification</h2>
            <div className="meta">
              <span><b>From:</b> Mail Delivery Subsystem &lt;mailer-daemon@example.com&gt;</span>
              <span><b>Received:</b> Dec 9, 2026, 2:19 PM</span>
            </div>
            <div className="line">
              <button className="to" aria-expanded={full} onClick={() => setFull(!full)}>
                <b>To:</b> Alex Morgan &lt;alex@example.com&gt;, Design team &lt;design@example.com&gt;, Support &lt;support@example.com&gt;
              </button>
              <button className="toggle" aria-expanded={files} onClick={() => setFiles(!files)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M21 11.5 12 20.5a6 6 0 0 1-8.5-8.5L13 2.5a4 4 0 0 1 5.7 5.7L9.2 17.7a2 2 0 0 1-2.8-2.8L15 6.3" />
                </svg>
                {many ? attachments.length + ' attachments' : '1 attachment'}
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  <path d="m4 6 4 4 4-4" />
                </svg>
              </button>
            </div>
            {files && <>
              <div className="files">
                {attachments.map(([name, size]) => (
                  <button key={name} className="file" title={name} aria-expanded={selected === name}
                    onClick={() => setSelected(selected === name ? undefined : name)}>
                    <span className="filename">{name}</span><span className="size">{size}</span>
                  </button>
                ))}
              </div>
              {selected && <small>{selected}</small>}
            </>}
          </article>
        </div>
      </Panel>
    </ThemeProvider>
  );
}

export default {
  title: 'Layouts/WebmailInbox/Mail details',
  parameters: { layout: 'fullscreen' },
  tags: ['!autodocs'],
} satisfies Meta;

function ToolbarMail({ many = false }: { many?: boolean }) {
  const [globals] = useGlobals();
  const { scheme, theme } = storyAppearance(globals);
  return <MailDetails many={many} scheme={scheme} mode={theme} />;
}

export const Interactive: StoryObj = {
  render: () => <ToolbarMail />,
};

export const AllThemes: StoryObj = {
  render: () => <>{schemes.map(scheme => (
    <React.Fragment key={scheme}>
      <MailDetails scheme={scheme} mode="light" />
      <MailDetails scheme={scheme} mode="dark" />
    </React.Fragment>
  ))}</>,
};

export const TwelveAttachments: StoryObj = {
  render: () => <ToolbarMail many />,
};

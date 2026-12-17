import styled from 'styled-components';

export const Shell = styled.main`
  --muted: color-mix(in srgb, var(--ink) 74%, var(--paper));
  --wash: color-mix(in srgb, var(--accent) 11%, var(--paper));
  height: 100vh;
  height: 100dvh;
  display: flex;
  flex-direction: column;
  font: 14px/1.45 ${({ theme }) => theme.typography.fontFamily.sans};
  color: var(--ink);
  background: var(--page);
  padding: clamp(8px, 2vw, 28px);
  &,
  * {
    box-sizing: border-box;
  }
  button,
  select,
  textarea {
    font: inherit;
    background: transparent;
    border: 0;
    color: inherit;
  }
  button,
  select,
  a {
    cursor: pointer;
  }
  button,
  select {
    display: inline-flex;
    gap: 6px;
    align-items: center;
    justify-content: center;
    min-height: 32px;
    padding: 4px 9px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 600;
  }
  button:hover,
  a:hover,
  select:hover {
    background: var(--wash);
  }
  :focus-visible {
    outline: 2px solid currentColor;
    outline-offset: -2px;
  }
  .muted,
  .snippet,
  .stamp {
    color: var(--muted);
  }
  .toolbar,
  .modes,
  .palette,
  header,
  footer,
  .stamp,
  .files {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .toolbar {
    justify-content: space-between;
    margin-bottom: 14px;
    flex-wrap: wrap;
  }
  .toolbar strong {
    font-size: 21px;
    letter-spacing: -0.5px;
  }
  .toolbar strong span {
    font-size: 14px;
    font-weight: 500;
  }
  .modes {
    background: var(--paper);
    padding: 3px;
    border-radius: 10px;
    border: 1px solid var(--line);
  }
  button[aria-pressed='true'] {
    background: var(--ink);
    color: var(--paper);
  }
  option {
    background: var(--paper);
    color: var(--ink);
  }
  ol {
    list-style: none;
    flex: 1;
    min-height: 0;
    overflow: auto;
    container-type: size;
    margin: 0;
    padding: 0;
    background: var(--paper);
    border: 1px solid var(--line);
    border-radius: 12px;
    overflow-anchor: none;
    scrollbar-gutter: stable;
  }
  li {
    border-bottom: 1px solid var(--line);
  }
  .summaryRow {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 36px;
    align-items: center;
    padding-right: 8px;
  }
  .summaryRow:hover,
  .summaryRow:focus-within {
    background: var(--wash);
  }
  .summaryRow .row:hover {
    background: transparent;
  }
  .rowFlags {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 4px;
    width: 36px;
  }
  .stamp time {
    width: 105px;
    text-align: right;
    white-space: nowrap;
  }
  .rowActions {
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .more {
    width: 32px;
    height: 32px;
    padding: 0;
    color: var(--muted);
  }
  .more:hover,
  .more[aria-expanded='true'] {
    color: var(--ink);
    background: color-mix(in srgb, var(--ink) 11%, transparent);
  }
  .rowActions [role='menu'] {
    background: var(--paper);
    color: var(--ink);
    border: 1px solid var(--line);
    box-shadow: ${({ theme }) => theme.shadows.lg};
    padding: 5px;
    min-width: 206px;
    overscroll-behavior: contain;
  }
  .rowActions [role='menuitem'] {
    min-height: 36px;
    font-weight: 500;
    gap: 10px;
    justify-content: flex-start;
  }
  .rowActions [role='menuitem']:last-child {
    color: color-mix(
      in srgb,
      ${({ theme }) => theme.colors.error} 70%,
      var(--ink)
    );
  }
  .rowActions [role='menuitem']:is(:hover, :focus-visible) {
    background: var(--wash);
  }
  .rowActions hr {
    border: 0;
    height: 1px;
    background: var(--line);
    margin: 4px;
  }
  .undo {
    padding: 6px 16px;
    color: var(--muted);
  }
  @media (pointer: coarse), (max-width: 680px) {
    .summaryRow {
      grid-template-columns: minmax(0, 1fr) 44px;
      padding-right: 2px;
    }
    .more,
    .rowActions [role='menuitem'] {
      min-height: 44px;
    }
    .more {
      width: 44px;
    }
    .stamp time {
      width: auto;
    }
    .stamp {
      font-size: 11px;
      gap: 4px;
    }
    .rowFlags {
      width: auto;
    }
  }
  .row {
    min-width: 0;
    display: grid;
    width: 100%;
    grid-template-columns: 30px minmax(110px, 17%) 1fr auto;
    text-align: left;
    gap: 12px;
    padding: 8px 6px 8px 16px;
    min-height: 46px;
    border-radius: 0;
    font-weight: 400;
    font-size: 14px;
  }
  .row strong,
  .subject,
  .filename,
  .files a span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .avatar {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--page);
    font-size: 11px;
    font-weight: 700;
  }
  .stamp {
    font-size: 12px;
    font-variant-numeric: tabular-nums;
  }
  .open {
    box-shadow: inset 3px 0 var(--accent);
  }
  .open .summaryRow,
  .edition {
    background: var(--wash);
  }
  .open .subject {
    font-weight: 700;
  }
  .reader {
    display: flex;
    flex-direction: column;
    max-height: 65cqh;
    margin-left: 3px;
  }
  header,
  footer {
    flex: none;
    flex-wrap: wrap;
    padding: 6px 18px;
    font-size: 13px;
    min-height: 44px;
  }
  header {
    border-bottom: 1px solid var(--line);
  }
  header > div:first-child {
    margin-right: auto;
  }
  footer {
    border-top: 1px solid var(--line);
  }
  textarea {
    resize: none;
    flex: 1;
    min-width: 0;
    height: 52px;
    border: 1px solid var(--line);
    padding: 6px;
    border-radius: 6px;
  }
  .viewport {
    min-height: 0;
    display: flex;
    flex-direction: column;
    position: relative;
  }
  .scroll {
    overflow: auto;
    min-height: 0;
    scrollbar-gutter: stable;
  }
  .fade {
    position: absolute;
    inset-inline: 0;
    height: 18px;
    pointer-events: none;
    opacity: 0;
    background: linear-gradient(var(--paper), transparent);
  }
  .top {
    top: 0;
  }
  .bottom {
    bottom: 0;
    transform: rotate(180deg);
  }
  .scroll[data-top='true'] ~ .top,
  .scroll[data-bottom='true'] ~ .bottom {
    opacity: 1;
  }
  article {
    max-width: 700px;
    margin: auto;
    padding: 20px clamp(16px, 3vw, 36px);
    font-size: 16px;
    line-height: 1.65;
    overflow-wrap: anywhere;
  }
  article p {
    margin: 0;
  }
  h1 {
    font: 500 clamp(26px, 3vw, 38px)/1.15
      ${({ theme }) => theme.typography.fontFamily.serif};
    margin: 12px 0;
  }
  h2 {
    margin: 24px 0 6px;
    font-size: 17px;
  }
  .edition {
    display: inline-block;
    border-radius: 4px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 1.3px;
    padding: 5px 9px;
  }
  .files {
    flex-wrap: wrap;
    padding: 12px 18px;
    border-bottom: 1px solid var(--line);
  }
  .files a {
    display: flex;
    max-width: min(100%, 240px);
    padding: 6px 10px;
    color: inherit;
    font-size: 13px;
    text-decoration: none;
    border-radius: 8px;
    border: 1px solid var(--line);
  }
  &[data-mode='classic'] .reader {
    display: block;
    overflow: auto;
    max-height: 80vh;
  }
  &[data-mode='classic'] .scroll {
    overflow: visible;
  }
  &[data-mode='classic'] article {
    max-height: 60vh;
    overflow: auto;
  }
  &[data-mode='classic'] .fade {
    display: none;
  }
  &[data-focus='true'] {
    padding: 0;
  }
  &[data-focus='true'] .reader {
    height: 100cqh;
    max-height: none;
  }
  &[data-focus='true'] .viewport {
    flex: 1;
  }
  &[data-focus='true'] .scroll {
    flex: 1;
  }
  @media (max-width: 680px) {
    .toolbar {
      margin-bottom: 8px;
    }
    .modes {
      order: 3;
      width: 100%;
      gap: 0;
    }
    .modes button {
      flex: 1 1 auto;
      font-size: 12px;
      padding: 5px 4px;
      white-space: nowrap;
    }
    .row {
      grid-template-columns: 28px 1fr auto;
      gap: 2px 8px;
      padding: 8px;
    }
    .avatar {
      grid-row: span 2;
    }
    .subject {
      grid-row: 2;
      grid-column: 2/-1;
    }
    .stamp {
      grid-row: 1;
      grid-column: 3;
    }
    header,
    footer,
    .files {
      padding: 6px 8px;
    }
    header button,
    footer button {
      min-height: 40px;
    }
    &[data-focus='false']:not([data-mode='classic']) .reader {
      max-height: none;
    }
    &[data-focus='false']:not([data-mode='classic']) .scroll {
      overflow: visible;
    }
    .files a {
      width: 100%;
      max-width: none;
    }
  }
`;

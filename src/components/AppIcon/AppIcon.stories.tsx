import type { Meta, StoryObj } from '@storybook/react';
import styled from 'styled-components';
import { adaptiveColor } from '../../theme/helpers';

const Grid = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 32px;
  align-items: flex-end;
`;

const IconCard = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
`;

const Preview = styled.div<{ $size: number }>`
  width: ${({ $size }) => $size}px;
  height: ${({ $size }) => $size}px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
  background: ${({ theme }) =>
    adaptiveColor(theme, '#f5f5f5', '#2a2a2a')};
  display: flex;
  align-items: center;
  justify-content: center;

  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
`;

const Label = styled.span`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.text.secondary};
  text-align: center;
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
`;

const FileName = styled.code`
  font-size: 11px;
  color: ${({ theme }) => theme.colors.text.disabled};
  font-family: monospace;
`;

const Section = styled.div`
  margin-bottom: 40px;
`;

const SectionTitle = styled.h3`
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  color: ${({ theme }) => theme.colors.text.primary};
  margin: 0 0 20px;
  font-size: 16px;
`;

const CodeBlock = styled.pre`
  background: ${({ theme }) =>
    adaptiveColor(theme, '#f5f5f5', '#1a1a2e')};
  color: ${({ theme }) => theme.colors.text.primary};
  padding: 16px;
  border-radius: 8px;
  font-size: 13px;
  line-height: 1.6;
  overflow-x: auto;
  font-family: monospace;
`;

function AppIconShowcase() {
  const icons = [
    { src: '/favicon.svg', label: 'Favicon SVG', file: 'favicon.svg', display: 32 },
    { src: '/favicon.png', label: 'Favicon 32', file: 'favicon.png', display: 48 },
    { src: '/favicon-16x16.png', label: '16×16', file: 'favicon-16x16.png', display: 32 },
    { src: '/favicon-32x32.png', label: '32×32', file: 'favicon-32x32.png', display: 48 },
    { src: '/apple-touch-icon.png', label: 'Apple Touch', file: 'apple-touch-icon.png', display: 80 },
    { src: '/icon-192.png', label: 'PWA 192', file: 'icon-192.png', display: 96 },
    { src: '/icon-512.png', label: 'PWA 512', file: 'icon-512.png', display: 128 },
    { src: '/master.png', label: 'Master', file: 'master.png', display: 128 },
    { src: '/icon.svg', label: 'Master SVG', file: 'icon.svg', display: 128 },
  ];

  return (
    <div>
      <Section>
        <SectionTitle>App Icons</SectionTitle>
        <Grid>
          {icons.map((icon) => (
            <IconCard key={icon.file}>
              <Preview $size={icon.display}>
                <img src={icon.src} alt={icon.label} />
              </Preview>
              <Label>{icon.label}</Label>
              <FileName>{icon.file}</FileName>
            </IconCard>
          ))}
        </Grid>
      </Section>

      <Section>
        <SectionTitle>HTML Integration</SectionTitle>
        <CodeBlock>{`<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32x32.png" sizes="32x32" type="image/png">
<link rel="icon" href="/favicon-16x16.png" sizes="16x16" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta name="theme-color" content="#FF6B00">`}</CodeBlock>
      </Section>

      <Section>
        <SectionTitle>Regenerate</SectionTitle>
        <CodeBlock>{'npm run generate-icons'}</CodeBlock>
      </Section>
    </div>
  );
}

const meta: Meta = {
  title: 'Brand/App Icons',
};

export default meta;
type Story = StoryObj;

export const Overview: Story = {
  render: () => <AppIconShowcase />,
};

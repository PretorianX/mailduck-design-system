import { useState } from 'react';
import styled from 'styled-components';
import { adaptiveColor } from '../../theme/helpers';
import { Alert } from '../Alert';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { CheckIcon, CodeIcon, CopyIcon } from '../Icons';

export type SieveValidationState = 'idle' | 'valid' | 'invalid';

export interface SieveScriptViewerProps {
  script: string;
  extensions?: string[];
  title?: string;
  subtitle?: string;
  validationStatus?: SieveValidationState;
  validationError?: string;
  onCopy?: (script: string) => void;
  onValidate?: () => void;
}

const Container = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.md};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.xl};
  padding: ${({ theme }) => theme.spacing.lg};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
`;

const Header = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.md};
  flex-wrap: wrap;
`;

const TitleBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const TitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  flex-wrap: wrap;
`;

const Heading = styled.h2`
  margin: 0;
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const Subtitle = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  flex-wrap: wrap;
`;

const ExtensionsBar = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  flex-wrap: wrap;
`;

const ExtLabel = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const CodeBlock = styled.pre`
  margin: 0;
  padding: ${({ theme }) => theme.spacing.md};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) =>
    adaptiveColor(theme, theme.colors.gray[100], 'rgba(0, 0, 0, 0.28)')};
  color: ${({ theme }) => theme.colors.text.primary};
  font-family: ${({ theme }) => theme.typography.fontFamily.mono};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  line-height: 1.65;
  overflow-x: auto;
`;

const CodeLine = styled.div`
  display: grid;
  grid-template-columns: 32px minmax(0, 1fr);
  gap: ${({ theme }) => theme.spacing.sm};
`;

const LineNo = styled.span`
  user-select: none;
  text-align: right;
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const LineContent = styled.code`
  font-family: inherit;
  white-space: pre;
`;

export function SieveScriptViewer({
  script,
  extensions = [],
  title = 'Compiled Sieve script',
  subtitle = 'RFC 5228 script generated from your active pipeline rules (JMAP urn:ietf:params:jmap:sieve).',
  validationStatus = 'valid',
  validationError,
  onCopy,
  onValidate,
}: SieveScriptViewerProps) {
  const [copied, setCopied] = useState(false);
  const lines = script.split('\n');

  const handleCopy = () => {
    onCopy?.(script);
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(script).catch(() => undefined);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <Container>
      <Header>
        <TitleBlock>
          <TitleRow>
            <CodeIcon size={18} />
            <Heading>{title}</Heading>
            {validationStatus === 'valid' ? (
              <Badge variant="success" size="sm">
                Valid RFC 5228 Sieve
              </Badge>
            ) : null}
            {validationStatus === 'invalid' ? (
              <Badge variant="error" size="sm">
                Syntax error
              </Badge>
            ) : null}
          </TitleRow>
          <Subtitle>{subtitle}</Subtitle>
        </TitleBlock>
        <Actions>
          {onValidate ? (
            <Button type="button" variant="secondary" size="sm" onClick={onValidate}>
              Validate script
            </Button>
          ) : null}
          <Button type="button" variant="secondary" size="sm" onClick={handleCopy}>
            {copied ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
            <span>{copied ? 'Copied' : 'Copy script'}</span>
          </Button>
        </Actions>
      </Header>

      {validationStatus === 'invalid' && validationError ? (
        <Alert variant="error">{validationError}</Alert>
      ) : null}

      {extensions.length > 0 ? (
        <ExtensionsBar aria-label="Required Sieve extensions">
          <ExtLabel>Capabilities:</ExtLabel>
          {extensions.map((ext) => (
            <Badge key={ext} variant="accent" size="sm">
              {ext}
            </Badge>
          ))}
        </ExtensionsBar>
      ) : null}

      <CodeBlock tabIndex={0} aria-label={title}>
        {lines.map((line, index) => (
          <CodeLine key={`${index + 1}-${line}`}>
            <LineNo aria-hidden>{index + 1}</LineNo>
            <LineContent>{line || ' '}</LineContent>
          </CodeLine>
        ))}
      </CodeBlock>
    </Container>
  );
}

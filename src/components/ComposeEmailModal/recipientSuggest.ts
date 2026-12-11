export interface ComposeContact {
  id: string;
  displayName: string;
  emails: string[];
}

export interface RecipientMatch {
  contactId: string;
  displayName: string;
  email: string;
}

function splitRecipients(value: string): string[] {
  const tokens: string[] = [];
  let current = '';
  let inAngles = false;
  let inQuotes = false;
  for (let index = 0; index < value.length; index += 1) {
    const char = value[index];
    if (char === '"' && !inAngles) {
      inQuotes = !inQuotes;
      current += char;
    } else if (char === '<' && !inQuotes) {
      inAngles = true;
      current += char;
    } else if (char === '>' && inAngles) {
      inAngles = false;
      current += char;
    } else if ((char === ',' || char === ';') && !inAngles && !inQuotes) {
      if (current.trim()) tokens.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  if (current.trim()) tokens.push(current.trim());
  return tokens;
}

function emailOf(token: string): string {
  const angled = token.match(/<([^>]+)>/);
  return (angled?.[1] ?? token).trim();
}

function endsWithSeparator(value: string): boolean {
  const trimmed = value.trimEnd();
  if (!/[,;]$/.test(trimmed)) return false;
  let inAngles = false;
  let inQuotes = false;
  for (let index = 0; index < trimmed.length; index += 1) {
    const char = trimmed[index];
    if (char === '"' && !inAngles) inQuotes = !inQuotes;
    else if (char === '<' && !inQuotes) inAngles = true;
    else if (char === '>' && inAngles) inAngles = false;
  }
  return !inQuotes && !inAngles;
}

export function activeRecipientQuery(value: string): string {
  if (endsWithSeparator(value)) return '';
  const tokens = splitRecipients(value);
  return tokens.length === 0 ? '' : tokens[tokens.length - 1];
}

export function recipientTokens(value: string): string[] {
  return splitRecipients(value).map(emailOf);
}

function matchesFor(contacts: ComposeContact[], value: string, requireQuery: boolean): RecipientMatch[] {
  const query = activeRecipientQuery(value).toLowerCase();
  if (requireQuery && query.length < 1) return [];
  const taken = new Set(recipientTokens(value).map((token) => token.toLowerCase()));
  const matches: RecipientMatch[] = [];
  for (const contact of contacts) {
    const nameHit = contact.displayName.toLowerCase().includes(query);
    for (const email of contact.emails) {
      const trimmed = email.trim();
      if (!trimmed) continue;
      const lower = trimmed.toLowerCase();
      if (taken.has(lower)) continue;
      if (!requireQuery || nameHit || lower.includes(query)) {
        matches.push({ contactId: contact.id, displayName: contact.displayName, email: trimmed });
      }
    }
  }
  return matches;
}

export function suggestRecipients(contacts: ComposeContact[], fieldValue: string): RecipientMatch[] {
  return matchesFor(contacts, fieldValue, true);
}

export function addressBookChoices(contacts: ComposeContact[], fieldValue: string): RecipientMatch[] {
  return matchesFor(contacts, fieldValue, false);
}

export function replaceActiveRecipient(value: string, email: string): string {
  const tokens = splitRecipients(value);
  const committed = endsWithSeparator(value) ? tokens : tokens.slice(0, -1);
  if (committed.some((token) => emailOf(token).toLowerCase() === email.toLowerCase())) {
    return committed.join(', ');
  }
  return [...committed, email].join(', ');
}

export function appendRecipient(value: string, email: string): string {
  const active = activeRecipientQuery(value).toLowerCase();
  const tokens = splitRecipients(value);
  const kept = tokens.filter((token, index) => {
    const lower = token.toLowerCase();
    const isTrailingPartial = index === tokens.length - 1 && lower === active && !lower.includes('@');
    return !isTrailingPartial;
  });
  if (kept.some((token) => emailOf(token).toLowerCase() === email.toLowerCase())) {
    return kept.join(', ');
  }
  return [...kept, email].join(', ');
}

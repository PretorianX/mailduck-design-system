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

function lastSeparatorIndex(value: string): number {
  let splitAt = -1;
  let inAngles = false;
  for (let index = 0; index < value.length; index += 1) {
    const char = value[index];
    if (char === '<') inAngles = true;
    else if (char === '>') inAngles = false;
    else if ((char === ',' || char === ';') && !inAngles) splitAt = index;
  }
  return splitAt;
}

export function activeRecipientQuery(value: string): string {
  const splitAt = lastSeparatorIndex(value);
  const active = splitAt === -1 ? value : value.slice(splitAt + 1);
  return active.trim();
}

export function recipientTokens(value: string): string[] {
  const tokens: string[] = [];
  let current = '';
  let inAngles = false;
  for (let index = 0; index < value.length; index += 1) {
    const char = value[index];
    if (char === '<') {
      inAngles = true;
      current += char;
    } else if (char === '>') {
      inAngles = false;
      current += char;
    } else if ((char === ',' || char === ';') && !inAngles) {
      if (current.trim()) tokens.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  if (current.trim()) tokens.push(current.trim());
  return tokens.map((token) => {
    const angled = token.match(/<([^>]+)>/);
    return (angled?.[1] ?? token).trim();
  });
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
  const splitAt = lastSeparatorIndex(value);
  const committed = splitAt === -1 ? '' : value.slice(0, splitAt);
  const kept = recipientTokens(committed).filter((token) => token.includes('@'));
  if (kept.some((token) => token.toLowerCase() === email.toLowerCase())) {
    return kept.join(', ');
  }
  return [...kept, email].join(', ');
}

export function appendRecipient(value: string, email: string): string {
  const kept = recipientTokens(value).filter((token) => token.includes('@'));
  if (kept.some((token) => token.toLowerCase() === email.toLowerCase())) {
    return kept.join(', ');
  }
  return [...kept, email].join(', ');
}

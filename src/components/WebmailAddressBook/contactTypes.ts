export interface ContactValue {
  value: string;
  type?: string;
  preferred?: boolean;
}

export interface ContactRef {
  id: string;
  bookId: string;
  kind: 'individual' | 'org' | 'group';
  displayName: string;
  organization?: string;
  emails?: ContactValue[];
  phones?: ContactValue[];
  photoUrl?: string;
  notes?: string;
  /** Distribution lists only. */
  memberCount?: number;
}

export function enabledIndex(ids: string[], value: string): number {
  const index = ids.indexOf(value);
  return index === -1 ? 0 : index;
}

export function tabStopId(ids: string[], value: string): string | undefined {
  if (ids.includes(value)) return value;
  return ids[0];
}

export function wrapIndex(index: number, length: number): number {
  if (length <= 0) return 0;
  return (index + length) % length;
}

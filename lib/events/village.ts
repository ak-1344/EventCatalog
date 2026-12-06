export function normalizeVillageName(value: string): string {
  return value.normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase()
}

export function displayVillageName(value: string): string {
  return value.normalize('NFC').trim().replace(/\s+/g, ' ')
}

export function villagesMatch(a: string, b: string): boolean {
  return normalizeVillageName(a) === normalizeVillageName(b)
}

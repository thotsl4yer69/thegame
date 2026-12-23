/**
 * Defensive browser storage boundary.
 *
 * All reads and writes are best-effort: private browsing, quota limits, disabled
 * storage, and embedded WebViews must not prevent the game from starting.
 */
function storageOrNull(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function readText(key: string, fallback = ''): string {
  try {
    return storageOrNull()?.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeText(key: string, value: string): boolean {
  try {
    const storage = storageOrNull();
    if (!storage) return false;
    storage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function readNumber(key: string, fallback = 0): number {
  const value = Number(readText(key, String(fallback)));
  return Number.isFinite(value) ? value : fallback;
}

export function writeNumber(key: string, value: number): boolean {
  return Number.isFinite(value) && writeText(key, String(value));
}

export function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = storageOrNull()?.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJson<T>(key: string, value: T): boolean {
  try {
    return writeText(key, JSON.stringify(value));
  } catch {
    return false;
  }
}

export function readStringList(key: string): string[] {
  const value = readJson<unknown>(key, []);
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : [];
}

export function removeStoredValue(key: string): boolean {
  try {
    const storage = storageOrNull();
    if (!storage) return false;
    storage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

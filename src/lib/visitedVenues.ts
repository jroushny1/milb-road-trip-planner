import { VisitedVenuesState } from './types';

const STORAGE_KEY = 'milb-visited-venues';
const CURRENT_VERSION = 1;

export function loadVisitedVenues(): Set<string> {
  if (typeof window === 'undefined') return new Set();

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return new Set();

    const data: VisitedVenuesState = JSON.parse(stored);
    return new Set(data.venues);
  } catch (e) {
    console.error('Failed to load visited venues:', e);
    return new Set();
  }
}

export function saveVisitedVenues(venues: Set<string>): void {
  if (typeof window === 'undefined') return;

  const state: VisitedVenuesState = {
    venues: Array.from(venues),
    lastUpdated: new Date().toISOString(),
    version: CURRENT_VERSION,
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function toggleVisitedVenue(team: string): Set<string> {
  const current = loadVisitedVenues();
  if (current.has(team)) {
    current.delete(team);
  } else {
    current.add(team);
  }
  saveVisitedVenues(current);
  return current;
}

export function clearAllVisitedVenues(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}

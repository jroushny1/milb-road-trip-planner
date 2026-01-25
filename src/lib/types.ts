export interface Venue {
  team: string;
  stadium: string;
  city: string;
  state: string;
  lat: number;
  lon: number;
  level: string;
  affiliate: string;
  league: string;
  timezone?: string;
  logoUrl?: string;
}

export interface Game {
  date: string;
  dayOfWeek: string;
  timeUtc: string;
  homeTeam: string;
  awayTeam: string;
  venue: string;
  level: string;
}

export interface TripStop {
  date: string;
  day: string;  // Day of week (computed from date)
  game: Game;
  milesTo: number;
  hoursTo: number;
  from: string;
  localTime?: string;
}

export interface TripResult {
  route: TripStop[];
  totalGames: number;
  totalMiles: number;
  totalDriveHours: number;
  uniqueVenues: number;
}

export interface TripParams {
  startVenue: string;
  startDate: string;
  endDate: string;
  maxDailyDriveHours: number;
  levels?: string[];
}

// Visited venues tracking
export interface VisitedVenuesState {
  venues: string[];
  lastUpdated: string;
  version: number;
}

// Trip suggestions
export interface TripSuggestion {
  id: string;
  startVenue: string;
  result: TripResult;
  region: string;
  score: number;
}

export interface SuggestionParams {
  startDate: string;
  endDate: string;
  maxDailyDriveHours: number;
  levels?: string[];
  excludeVenues?: Set<string>;
  maxSuggestions?: number;
}

export type PlannerMode = 'specific' | 'suggest';

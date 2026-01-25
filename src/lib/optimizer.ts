import { Venue, Game, TripResult, TripStop, TripParams, TripSuggestion, SuggestionParams } from './types';
import { stateTimezones, utcToLocal } from './timezones';

// Haversine formula for distance calculation
export function haversineMiles(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 3959; // Earth's radius in miles

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.asin(Math.sqrt(a));
  return R * c;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}

// Estimate drive time (55 mph average)
export function estimateDriveHours(miles: number): number {
  return miles / 55;
}

// Group games by date
function gamesByDate(games: Game[]): Map<string, Game[]> {
  const byDate = new Map<string, Game[]>();
  for (const game of games) {
    const existing = byDate.get(game.date) || [];
    existing.push(game);
    byDate.set(game.date, existing);
  }
  return byDate;
}

// Filter games by date range and levels
function filterGames(
  games: Game[],
  startDate: string,
  endDate: string,
  levels?: string[]
): Game[] {
  return games.filter((game) => {
    if (game.date < startDate || game.date > endDate) return false;
    if (levels && levels.length > 0 && !levels.includes(game.level)) return false;
    return true;
  });
}

// Main optimization function
export function optimizeTrip(
  venues: Map<string, Venue>,
  games: Game[],
  params: TripParams,
  excludeVenues?: Set<string>
): TripResult {
  const { startVenue, startDate, endDate, maxDailyDriveHours, levels } = params;

  // Filter games to date range
  const availableGames = filterGames(games, startDate, endDate, levels);
  const gamesDict = gamesByDate(availableGames);

  // Build route
  const route: TripStop[] = [];
  // Initialize visited with excluded venues (treat them as already visited)
  const visitedVenues = new Set<string>(excludeVenues || []);
  let currentLocation = startVenue;

  // Parse dates
  const start = new Date(startDate);
  const end = new Date(endDate);

  let totalMiles = 0;
  let totalDriveHours = 0;

  // Iterate through each day
  const currentDate = new Date(start);
  while (currentDate <= end) {
    const dateStr = currentDate.toISOString().split('T')[0];
    const dayGames = gamesDict.get(dateStr) || [];

    if (dayGames.length > 0) {
      // Score each possible game
      let bestGame: Game | null = null;
      let bestScore = -Infinity;
      let bestMiles = 0;
      let bestHours = 0;

      for (const game of dayGames) {
        const homeTeam = game.homeTeam;
        const destVenue = venues.get(homeTeam);
        if (!destVenue) continue;

        // Skip excluded venues entirely
        if (excludeVenues?.has(homeTeam)) continue;

        // Calculate distance
        let miles = 0;
        let hours = 0;

        const currVenue = venues.get(currentLocation);
        if (currVenue) {
          miles = haversineMiles(currVenue.lat, currVenue.lon, destVenue.lat, destVenue.lon);
          hours = estimateDriveHours(miles);
        }

        // Skip if too far
        if (hours > maxDailyDriveHours) continue;

        // Calculate score
        let score = -miles * 0.5; // Mild preference for shorter drives

        // Look ahead for future options
        let futureOptions = 0;
        let futureNewVenues = 0;

        for (let futureDay = 1; futureDay <= 3; futureDay++) {
          const futureDate = new Date(currentDate);
          futureDate.setDate(futureDate.getDate() + futureDay);
          const futureDateStr = futureDate.toISOString().split('T')[0];
          const futureGames = gamesDict.get(futureDateStr) || [];

          for (const fg of futureGames) {
            const fgVenue = venues.get(fg.homeTeam);
            if (fgVenue) {
              const fgDist = haversineMiles(destVenue.lat, destVenue.lon, fgVenue.lat, fgVenue.lon);
              if (estimateDriveHours(fgDist) <= 4) {
                futureOptions++;
                if (!visitedVenues.has(fg.homeTeam)) {
                  futureNewVenues++;
                }
              }
            }
          }
        }

        score += futureOptions * 20;
        score += futureNewVenues * 100;

        // Big bonus for new venues
        if (!visitedVenues.has(homeTeam)) {
          score += 500;
        }

        if (score > bestScore) {
          bestScore = score;
          bestGame = game;
          bestMiles = miles;
          bestHours = hours;
        }
      }

      if (bestGame) {
        const venue = venues.get(bestGame.homeTeam);
        const timezone = venue ? stateTimezones[venue.state] || 'America/New_York' : 'America/New_York';
        const localTime = utcToLocal(bestGame.timeUtc, bestGame.date, timezone);

        route.push({
          date: dateStr,
          day: bestGame.dayOfWeek,
          game: bestGame,
          milesTo: Math.round(bestMiles * 10) / 10,
          hoursTo: Math.round(bestHours * 10) / 10,
          from: currentLocation,
          localTime,
        });

        totalMiles += bestMiles;
        totalDriveHours += bestHours;
        visitedVenues.add(bestGame.homeTeam);
        currentLocation = bestGame.homeTeam;
      }
    }

    currentDate.setDate(currentDate.getDate() + 1);
  }

  return {
    route,
    totalGames: route.length,
    totalMiles: Math.round(totalMiles * 10) / 10,
    totalDriveHours: Math.round(totalDriveHours * 10) / 10,
    uniqueVenues: visitedVenues.size,
  };
}

// Region classification for trip suggestions
function getRegion(venue: Venue): string {
  const { lat, lon } = venue;

  // West Coast
  if (lon < -115) return 'West Coast';
  // Southwest (AZ, NM, southern NV)
  if (lat < 37 && lon < -103 && lon >= -115) return 'Southwest';
  // Texas
  if (lat < 37 && lon >= -106 && lon < -93) return 'Texas';
  // Midwest
  if (lat >= 37 && lon < -80 && lon >= -104) return 'Midwest';
  // Southeast
  if (lat < 38 && lon >= -93) return 'Southeast';
  // Northeast
  return 'Northeast';
}

// Pre-score venues for suggestion generation
function preScoreVenue(
  venue: Venue,
  venues: Map<string, Venue>,
  gamesDict: Map<string, Game[]>,
  startDate: Date,
  endDate: Date,
  maxDriveHours: number,
  excludeVenues?: Set<string>
): number {
  let score = 0;
  const currentDate = new Date(startDate);

  while (currentDate <= endDate) {
    const dateStr = currentDate.toISOString().split('T')[0];
    const dayGames = gamesDict.get(dateStr) || [];

    for (const game of dayGames) {
      if (excludeVenues?.has(game.homeTeam)) continue;

      const gameVenue = venues.get(game.homeTeam);
      if (gameVenue) {
        const dist = haversineMiles(venue.lat, venue.lon, gameVenue.lat, gameVenue.lon);
        const hours = estimateDriveHours(dist);

        if (hours <= maxDriveHours) {
          score += 10;
          // Bonus for being within easy drive
          if (hours <= maxDriveHours / 2) {
            score += 5;
          }
        }
      }
    }

    currentDate.setDate(currentDate.getDate() + 1);
  }

  return score;
}

// Generate trip suggestions from multiple starting points
export function generateTripSuggestions(
  venues: Map<string, Venue>,
  games: Game[],
  params: SuggestionParams
): TripSuggestion[] {
  const { startDate, endDate, maxDailyDriveHours, levels, excludeVenues, maxSuggestions = 10 } = params;

  // Filter games to date range
  const availableGames = filterGames(games, startDate, endDate, levels);
  const gamesDict = gamesByDate(availableGames);

  // Get all venues that have games in the date range
  const venuesWithGames = new Set<string>();
  for (const game of availableGames) {
    if (!excludeVenues?.has(game.homeTeam)) {
      venuesWithGames.add(game.homeTeam);
    }
  }

  // Pre-score all candidate venues
  const start = new Date(startDate);
  const end = new Date(endDate);

  const scoredVenues: Array<{ venue: Venue; preScore: number }> = [];

  Array.from(venuesWithGames).forEach((teamName) => {
    const venue = venues.get(teamName);
    if (venue && !excludeVenues?.has(teamName)) {
      const preScore = preScoreVenue(venue, venues, gamesDict, start, end, maxDailyDriveHours, excludeVenues);
      scoredVenues.push({ venue, preScore });
    }
  });

  // Sort by pre-score and take top 30 candidates
  scoredVenues.sort((a, b) => b.preScore - a.preScore);
  const topCandidates = scoredVenues.slice(0, 30);

  // Run full optimization for each candidate
  const suggestions: TripSuggestion[] = [];

  for (const { venue } of topCandidates) {
    const tripParams: TripParams = {
      startVenue: venue.team,
      startDate,
      endDate,
      maxDailyDriveHours,
      levels,
    };

    const result = optimizeTrip(venues, games, tripParams, excludeVenues);

    // Only include if we found games
    if (result.totalGames > 0) {
      suggestions.push({
        id: `suggestion-${venue.team}`,
        startVenue: venue.team,
        result,
        region: getRegion(venue),
        score: result.totalGames * 100 + result.uniqueVenues * 50 - result.totalDriveHours,
      });
    }
  }

  // Sort by score (games and venue diversity weighted heavily)
  suggestions.sort((a, b) => b.score - a.score);

  // Remove duplicates with very similar results (same number of games from nearby starts)
  const uniqueSuggestions: TripSuggestion[] = [];
  const seenGameCounts = new Map<number, number>();

  for (const suggestion of suggestions) {
    const gameCount = suggestion.result.totalGames;
    const existingWithSameCount = seenGameCounts.get(gameCount) || 0;

    // Allow max 3 suggestions with the same game count
    if (existingWithSameCount < 3) {
      uniqueSuggestions.push(suggestion);
      seenGameCounts.set(gameCount, existingWithSameCount + 1);
    }

    if (uniqueSuggestions.length >= maxSuggestions) break;
  }

  return uniqueSuggestions;
}
